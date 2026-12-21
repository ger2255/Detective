import { useEffect, useRef, useState } from 'react';
import type Phaser from 'phaser';
import { ZoomIn, ZoomOut, Maximize2, ScanSearch, CheckCircle2, Lock } from 'lucide-react';
import type { Hotspot } from '../game/types';
import { artUrl, ART_SIZE } from './art';
import { L, isRtl } from '../i18n';

const SCALE = 2; // texture is rendered at 2x the art size for crisp zooming
const TEX_W = ART_SIZE.w * SCALE;
const TEX_H = ART_SIZE.h * SCALE;
const DETECT_ZOOM = 1.5; // must be zoomed this much beyond "fit" to analyse details

interface Api {
  zoom: (f: number) => void;
  reset: () => void;
}

function rasterise(id: string): Promise<HTMLCanvasElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = TEX_W;
      c.height = TEX_H;
      c.getContext('2d')!.drawImage(img, 0, 0, TEX_W, TEX_H);
      resolve(c);
    };
    img.onerror = reject;
    img.src = artUrl(id);
  });
}

/**
 * Phaser-powered photo inspector: drag to pan, wheel/pinch/buttons to zoom,
 * and scan (hover or tap) while zoomed in to discover hidden details.
 */
export function PhotoInspector({
  art,
  hotspots,
  found,
  onFind,
}: {
  art: string;
  hotspots: Hotspot[];
  found: string[];
  onFind: (id: string) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<Api | null>(null);
  const foundRef = useRef(found);
  foundRef.current = found;
  const onFindRef = useRef(onFind);
  onFindRef.current = onFind;
  const [ready, setReady] = useState(false);
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    let game: Phaser.Game | null = null;
    let cancelled = false;
    setReady(false);
    Promise.all([import('phaser'), rasterise(art)]).then(([mod, canvas]) => {
      if (cancelled || !host.current) return;
      const P = mod.default;
      const parent = host.current;

      class InspectScene extends P.Scene {
        baseZoom = 1;
        lens!: Phaser.GameObjects.Arc;
        marks!: Phaser.GameObjects.Graphics;
        labels: Phaser.GameObjects.Text[] = [];
        drawn = new Set<string>();
        last: { x: number; y: number } | null = null;
        pinch: { d: number; z: number } | null = null;

        constructor() {
          super('inspect');
        }
        create() {
          if (!this.textures.exists('photo')) this.textures.addCanvas('photo', canvas);
          this.add.image(0, 0, 'photo').setOrigin(0, 0);
          this.marks = this.add.graphics();
          this.lens = this.add.circle(0, 0, 70, 0x2ad4ff, 0.08).setStrokeStyle(3, 0x2ad4ff, 0.9).setVisible(false);
          const cam = this.cameras.main;
          cam.setBounds(0, 0, TEX_W, TEX_H);
          cam.setBackgroundColor('#02060c');
          this.input.addPointer(1);
          this.fit();
          this.scale.on('resize', () => this.fit());
          this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
            this.last = { x: p.x, y: p.y };
            this.scan(p);
          });
          this.input.on('pointerup', () => {
            this.last = null;
            this.pinch = null;
          });
          this.input.on('pointermove', (p: Phaser.Input.Pointer) => this.move(p));
          this.input.on('wheel', (p: Phaser.Input.Pointer, _o: unknown, _dx: number, dy: number) => this.zoomBy(dy < 0 ? 1.2 : 1 / 1.2, p));
          api.current = { zoom: (f) => this.zoomBy(f), reset: () => this.fit() };
          this.renderFound();
          setReady(true);
        }
        fit() {
          const cam = this.cameras.main;
          const { width, height } = this.scale.gameSize;
          this.baseZoom = Math.min(width / TEX_W, height / TEX_H);
          cam.setZoom(this.baseZoom);
          cam.centerOn(TEX_W / 2, TEX_H / 2);
          this.updateZoomState();
        }
        zoomBy(f: number, p?: Phaser.Input.Pointer) {
          const cam = this.cameras.main;
          const before = p ? cam.getWorldPoint(p.x, p.y) : null;
          const z = Math.min(this.baseZoom * 6, Math.max(this.baseZoom, cam.zoom * f));
          cam.setZoom(z);
          if (before && p) {
            const after = cam.getWorldPoint(p.x, p.y);
            cam.scrollX += before.x - after.x;
            cam.scrollY += before.y - after.y;
          }
          this.updateZoomState();
        }
        updateZoomState() {
          setZoomed(this.cameras.main.zoom >= this.baseZoom * DETECT_ZOOM - 0.001);
        }
        move(p: Phaser.Input.Pointer) {
          const p1 = this.input.pointer1;
          const p2 = this.input.pointer2;
          if (p1.isDown && p2.isDown) {
            const d = P.Math.Distance.Between(p1.x, p1.y, p2.x, p2.y);
            if (!this.pinch) this.pinch = { d, z: this.cameras.main.zoom };
            else {
              const target = this.pinch.z * (d / this.pinch.d);
              this.zoomBy(target / this.cameras.main.zoom);
            }
            return;
          }
          if (p.isDown && this.last) {
            const cam = this.cameras.main;
            cam.scrollX -= (p.x - this.last.x) / cam.zoom;
            cam.scrollY -= (p.y - this.last.y) / cam.zoom;
            this.last = { x: p.x, y: p.y };
          }
          this.scan(p);
        }
        scan(p: Phaser.Input.Pointer) {
          const cam = this.cameras.main;
          const w = cam.getWorldPoint(p.x, p.y);
          const active = cam.zoom >= this.baseZoom * DETECT_ZOOM - 0.001;
          this.lens.setPosition(w.x, w.y).setVisible(active).setRadius(60 / (cam.zoom / this.baseZoom));
          if (!active) return;
          for (const h of hotspots) {
            if (foundRef.current.includes(h.id)) continue;
            const d = P.Math.Distance.Between(w.x, w.y, h.x * SCALE, h.y * SCALE);
            if (d <= h.r * SCALE) {
              onFindRef.current(h.id);
              this.cameras.main.flash(180, 42, 212, 255, false);
            }
          }
        }
        renderFound() {
          for (const h of hotspots) {
            if (!foundRef.current.includes(h.id) || this.drawn.has(h.id)) continue;
            this.drawn.add(h.id);
            this.marks.lineStyle(5, 0x34d399, 1).strokeCircle(h.x * SCALE, h.y * SCALE, h.r * SCALE);
            const t = this.add
              .text(h.x * SCALE, (h.y - h.r) * SCALE - 14, h.label, {
                fontFamily: 'system-ui, sans-serif',
                rtl: isRtl(),
                fontSize: '26px',
                color: '#e7fff5',
                backgroundColor: 'rgba(6,40,30,0.85)',
                padding: { x: 10, y: 5 },
              })
              .setOrigin(0.5, 1);
            this.labels.push(t);
          }
        }
        update() {
          if (this.drawn.size < foundRef.current.length) this.renderFound();
        }
      }

      game = new P.Game({
        type: P.CANVAS,
        parent,
        backgroundColor: '#02060c',
        scale: { mode: P.Scale.RESIZE, width: parent.clientWidth, height: parent.clientHeight },
        scene: InspectScene,
        banner: false,
        audio: { noAudio: true },
        input: { mouse: { preventDefaultWheel: true }, touch: { capture: true } },
      });
    });
    return () => {
      cancelled = true;
      api.current = null;
      game?.destroy(true);
    };
    // Hotspots are static per art.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [art]);

  const total = hotspots.length;
  const got = hotspots.filter((h) => found.includes(h.id));

  return (
    <div>
      <div className="inspector" ref={host} aria-label={L("בוחן התמונות. גררו כדי להזיז, גללו או צבטו כדי להגדיל.", "Photo inspector. Drag to pan, scroll or pinch to zoom.")} role="img">
        {!ready && <img src={artUrl(art)} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />}
        <div className="scanline" />
      </div>
      <div className="inspector-tools">
        <button className="btn small" onClick={() => api.current?.zoom(1.4)} aria-label={L("הגדלה", "Zoom in")}>
          <ZoomIn size={16} /> {L('הגדלה', 'Zoom')}
        </button>
        <button className="btn small" onClick={() => api.current?.zoom(1 / 1.4)} aria-label={L("הקטנה", "Zoom out")}>
          <ZoomOut size={16} />
        </button>
        <button className="btn small" onClick={() => api.current?.reset()} aria-label={L("התאמה לתצוגה", "Fit to view")}>
          <Maximize2 size={16} />
        </button>
        <span className="spacer" />
        {total > 0 && (
          <span className={`badge ${zoomed ? 'cyan' : ''}`}>
            <ScanSearch size={14} /> {zoomed ? L('הסורק פעיל: רחפו מעל פרטים או הקישו עליהם', 'Scanner active — hover or tap details') : L('הגדילו את התמונה כדי להפעיל את הסורק', 'Zoom in to activate the scanner')}
          </span>
        )}
      </div>
      {total > 0 && (
        <div className="clue-list">
          <div className="small dim">
            {L(<>פרטים שהתגלו: {got.length} / {total}</>, <>Details discovered: {got.length} / {total}</>)}
          </div>
          {hotspots.map((h) =>
            found.includes(h.id) ? (
              <div className="clue" key={h.id}>
                <CheckCircle2 size={18} color="var(--green)" style={{ flex: 'none', marginTop: 2 }} />
                <div>
                  <b>{h.label}</b>
                  <div className="small">{h.detail}</div>
                </div>
              </div>
            ) : (
              <div className="clue locked" key={h.id}>
                <Lock size={16} style={{ flex: 'none', marginTop: 3 }} />
                <div className="small">{L('פרט שעוד לא התגלה', 'Undiscovered detail')}</div>
              </div>
            ),
          )}
        </div>
      )}
    </div>
  );
}
