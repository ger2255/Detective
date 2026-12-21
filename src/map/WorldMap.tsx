import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { geoGraticule10, geoNaturalEarth1, geoPath } from 'd3-geo';
import { Minus, Plus, Maximize2, Crosshair } from 'lucide-react';
import { countries, countryName, type CountryFeature } from './geo';
import type { LatLon } from '../game/types';
import { formatLatLon } from '../utils/geo-math';
import { L } from '../i18n';

const W = 960;
const H = 500;
const MIN_K = 1;
const MAX_K = 60;

export interface MapMarker extends LatLon {
  id: string;
  label: string;
  tone?: 'cyan' | 'green' | 'red' | 'amber';
}

export interface WorldMapProps {
  mode: 'explore' | 'country' | 'pin';
  selected?: string[];
  onToggleCountry?: (id: string, name: string) => void;
  pin?: LatLon | null;
  onPin?: (p: LatLon) => void;
  markers?: MapMarker[];
  /** Country id -> css class (e.g. correct / wrong / case). */
  highlight?: Record<string, string>;
  focus?: LatLon & { zoom: number };
  /** Show country names on hover (off during identification tasks). */
  showNames?: boolean;
  disabled?: boolean;
  ariaLabel?: string;
}

const projection = geoNaturalEarth1().fitExtent(
  [
    [8, 8],
    [W - 8, H - 8],
  ],
  { type: 'Sphere' },
);
const pathGen = geoPath(projection);
const spherePath = pathGen({ type: 'Sphere' }) ?? '';
const graticulePath = pathGen(geoGraticule10()) ?? '';

interface View {
  k: number;
  x: number;
  y: number;
}

function clampView(v: View): View {
  const k = Math.min(MAX_K, Math.max(MIN_K, v.k));
  const minX = W - W * k;
  const minY = H - H * k;
  return { k, x: Math.min(0, Math.max(minX, v.x)), y: Math.min(0, Math.max(minY, v.y)) };
}

function viewFor(focus?: LatLon & { zoom: number }): View {
  if (!focus) return { k: 1, x: 0, y: 0 };
  const p = projection([focus.lon, focus.lat]);
  if (!p) return { k: 1, x: 0, y: 0 };
  const k = focus.zoom;
  return clampView({ k, x: W / 2 - p[0] * k, y: H / 2 - p[1] * k });
}

const CountryPaths = memo(function CountryPaths({
  features,
  selected,
  hover,
  highlight,
}: {
  features: { f: CountryFeature; d: string }[];
  selected: string[];
  hover: string | null;
  highlight?: Record<string, string>;
}) {
  return (
    <g>
      {features.map(({ f, d }) => {
        const cls = ['country'];
        if (highlight?.[f.id]) cls.push(highlight[f.id]);
        if (selected.includes(f.id)) cls.push('selected');
        if (hover === f.id) cls.push('hover');
        return <path key={f.id} d={d} data-id={f.id} data-name={countryName(f.id)} className={cls.join(' ')} />;
      })}
    </g>
  );
});

export function WorldMap({
  mode,
  selected = [],
  onToggleCountry,
  pin,
  onPin,
  markers = [],
  highlight,
  focus,
  showNames = mode === 'explore',
  disabled,
  ariaLabel = L('מפת עולם אינטראקטיבית', 'Interactive world map'),
}: WorldMapProps) {
  const features = useMemo(() => countries().map((f) => ({ f, d: pathGen(f) ?? '' })), []);
  const svgRef = useRef<SVGSVGElement>(null);
  const gRef = useRef<SVGGElement>(null);
  const [view, setView] = useState<View>(() => viewFor(focus));
  const viewRef = useRef(view);
  const [hover, setHover] = useState<string | null>(null);
  const [cursor, setCursor] = useState<LatLon | null>(null);
  const [dragging, setDragging] = useState(false);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ moved: number; startDist: number; startK: number; target: Element | null; start: { x: number; y: number } } | null>(null);
  const raf = useRef(0);

  const focusKey = focus ? `${focus.lat},${focus.lon},${focus.zoom}` : 'none';
  useEffect(() => {
    const v = viewFor(focus);
    viewRef.current = v;
    setView(v);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusKey]);

  const apply = useCallback((v: View) => {
    const c = clampView(v);
    viewRef.current = c;
    gRef.current?.setAttribute('transform', `translate(${c.x} ${c.y}) scale(${c.k})`);
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => setView(c));
  }, []);

  const toSvg = useCallback((clientX: number, clientY: number) => {
    const r = svgRef.current!.getBoundingClientRect();
    return { x: ((clientX - r.left) * W) / r.width, y: ((clientY - r.top) * H) / r.height };
  }, []);

  const toLatLon = useCallback((sx: number, sy: number): LatLon | null => {
    const v = viewRef.current;
    const inv = projection.invert?.([(sx - v.x) / v.k, (sy - v.y) / v.k]);
    if (!inv || Number.isNaN(inv[0])) return null;
    return { lon: inv[0], lat: inv[1] };
  }, []);

  const zoomAt = useCallback(
    (factor: number, sx = W / 2, sy = H / 2) => {
      const v = viewRef.current;
      const k = Math.min(MAX_K, Math.max(MIN_K, v.k * factor));
      const f = k / v.k;
      apply({ k, x: sx - (sx - v.x) * f, y: sy - (sy - v.y) * f });
    },
    [apply],
  );

  // Wheel zoom (non-passive so the page does not scroll).
  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const p = toSvg(e.clientX, e.clientY);
      zoomAt(e.deltaY < 0 ? 1.25 : 0.8, p.x, p.y);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [toSvg, zoomAt]);

  const onPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    try {
      svgRef.current?.setPointerCapture(e.pointerId);
    } catch {
      /* synthetic pointer */
    }
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 1) {
      gesture.current = { moved: 0, startDist: 0, startK: viewRef.current.k, target: e.target as Element, start: { x: e.clientX, y: e.clientY } };
    } else if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      gesture.current = { moved: 99, startDist: Math.hypot(a.x - b.x, a.y - b.y), startK: viewRef.current.k, target: null, start: { x: 0, y: 0 } };
    }
  };

  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const prev = pointers.current.get(e.pointerId);
    if (e.pointerType === 'mouse' && !prev) {
      const p = toSvg(e.clientX, e.clientY);
      setCursor(toLatLon(p.x, p.y));
      const id = (e.target as Element).getAttribute?.('data-id');
      setHover(id ?? null);
    }
    if (!prev) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gesture.current;
    if (!g) return;
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      const mid = toSvg((a.x + b.x) / 2, (a.y + b.y) / 2);
      if (g.startDist > 0) zoomAt((g.startK * (dist / g.startDist)) / viewRef.current.k, mid.x, mid.y);
      return;
    }
    const r = svgRef.current!.getBoundingClientRect();
    const dx = ((e.clientX - prev.x) * W) / r.width;
    const dy = ((e.clientY - prev.y) * H) / r.height;
    g.moved += Math.abs(e.clientX - prev.x) + Math.abs(e.clientY - prev.y);
    if (g.moved > 6) {
      if (!dragging) setDragging(true);
      const v = viewRef.current;
      apply({ ...v, x: v.x + dx, y: v.y + dy });
    }
  };

  const onPointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    const g = gesture.current;
    pointers.current.delete(e.pointerId);
    setDragging(false);
    if (pointers.current.size > 0) return;
    gesture.current = null;
    if (!g || g.moved > 6 || disabled) return;
    // A tap/click.
    if (mode === 'country') {
      const el = g.target;
      const id = el?.getAttribute?.('data-id');
      if (id) onToggleCountry?.(id, el!.getAttribute('data-name') ?? id);
    } else if (mode === 'pin') {
      const p = toSvg(e.clientX, e.clientY);
      const ll = toLatLon(p.x, p.y);
      if (ll) onPin?.(ll);
    }
  };

  const k = view.k;
  const markerR = 6 / k;
  const hoverName = hover ? countryName(hover) : null;
  const pinXY = pin ? projection([pin.lon, pin.lat]) : null;

  return (
    <div className="map-wrap">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        role="application"
        aria-label={ariaLabel}
        className={`${dragging ? 'dragging' : ''} ${mode === 'pin' ? 'pin-mode' : ''}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerLeave={() => {
          setHover(null);
          setCursor(null);
        }}
      >
        <g ref={gRef} transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
          <path d={spherePath} className="sphere" />
          <path d={graticulePath} className="graticule" />
          <CountryPaths features={features} selected={selected} hover={mode === 'pin' ? null : hover} highlight={highlight} />
          {markers.map((m) => {
            const p = projection([m.lon, m.lat]);
            if (!p) return null;
            const color = m.tone === 'green' ? 'var(--green)' : m.tone === 'red' ? 'var(--red)' : m.tone === 'amber' ? 'var(--amber)' : 'var(--cyan)';
            return (
              <g key={m.id} pointerEvents="none">
                <circle cx={p[0]} cy={p[1]} r={markerR * 2.2} fill={color} opacity={0.25} />
                <circle cx={p[0]} cy={p[1]} r={markerR} fill={color} stroke="#fff" strokeWidth={1.5 / k} />
                <text direction="ltr" x={p[0] + markerR * 1.6} y={p[1] - markerR * 1.2} fontSize={12 / k} fill="#e6eef8" stroke="#06101f" strokeWidth={3 / k} paintOrder="stroke">
                  {m.label}
                </text>
              </g>
            );
          })}
          {pinXY && (
            <g pointerEvents="none" transform={`translate(${pinXY[0]} ${pinXY[1]}) scale(${1 / k})`}>
              <path d="M0 0 C-4 -10 -12 -14 -12 -22 A12 12 0 1 1 12 -22 C12 -14 4 -10 0 0 Z" fill="var(--red)" stroke="#fff" strokeWidth={1.5} />
              <circle cy={-22} r={4.5} fill="#fff" />
            </g>
          )}
        </g>
      </svg>
      <div className="map-controls">
        <button className="btn" onClick={() => zoomAt(1.5)} aria-label={L("הגדלה", "Zoom in")}>
          <Plus size={18} />
        </button>
        <button className="btn" onClick={() => zoomAt(1 / 1.5)} aria-label={L("הקטנה", "Zoom out")}>
          <Minus size={18} />
        </button>
        <button className="btn" onClick={() => apply(viewFor(focus))} aria-label={L("איפוס התצוגה", "Reset view")}>
          {focus ? <Crosshair size={18} /> : <Maximize2 size={18} />}
        </button>
      </div>
      <div className="map-readout">
        <span className="badge cyan mono">×{k.toFixed(1)}</span>
        {cursor && <span className="badge mono">{formatLatLon(cursor, 2)}</span>}
        {showNames && hoverName && <span className="badge">{hoverName}</span>}
        {L(<>{pin && <span className="badge red mono">סיכה: {formatLatLon(pin, 3)}</span>}</>, <>{pin && <span className="badge red mono">Pin: {formatLatLon(pin, 3)}</span>}</>)}
      </div>
    </div>
  );
}
