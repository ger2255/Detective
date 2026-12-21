import { useState } from 'react';
import { Camera, FileText, Mail, Database, MapPin, ScrollText, Map as MapIcon, Star, Columns2, X } from 'lucide-react';
import type { Evidence, Scenario } from '../game/types';
import { PhotoInspector } from './PhotoInspector';
import { artUrl } from './art';
import { formatLatLon } from '../utils/geo-math';
import { WorldMap } from '../map/WorldMap';
import { useGame } from '../game/GameContext';
import { sound } from '../audio/sound';
import { L } from '../i18n';

export const KIND_ICON = {
  photo: Camera,
  document: FileText,
  email: Mail,
  metadata: Database,
  coordinates: MapPin,
  log: ScrollText,
  map: MapIcon,
} as const;

export const KIND_LABEL = (): Record<Evidence['kind'], string> => ({
  photo: L('תצלום', 'Photograph'),
  document: L('מסמך', 'Document'),
  email: L('מייל', 'Email'),
  metadata: L('מטא-דאטה', 'Metadata'),
  coordinates: L('קואורדינטות', 'Coordinates'),
  log: L('יומן', 'Log'),
  map: L('מפה', 'Map'),
});

export function EvidenceBody({ ev, caseId, lite }: { ev: Evidence; caseId: string; lite?: boolean }) {
  const { session, findHotspot } = useGame();
  const found = (session(caseId)?.hotspots ?? []).filter((k) => k.startsWith(ev.id + ':')).map((k) => k.slice(ev.id.length + 1));
  return (
    <div className="col" style={{ gap: 12 }}>
      {ev.art &&
        (lite ? (
          <div className="photo-frame">
            <img src={artUrl(ev.art)} alt={ev.title} />
          </div>
        ) : (
          <PhotoInspector art={ev.art} hotspots={ev.hotspots ?? []} found={found} onFind={(id) => findHotspot(caseId, `${ev.id}:${id}`)} />
        ))}
      {ev.kind === 'email' && ev.fields && (
        <div className="email-head" dir="ltr">
          {ev.fields.map((f) => (
            <div key={f.id}>
              <span>{f.key}:</span> {f.value}
            </div>
          ))}
        </div>
      )}
      {ev.kind !== 'email' && ev.fields && (
        <table className="meta-table">
          <tbody>
            {ev.fields.map((f) => (
              <tr key={f.id}>
                <th scope="row">{f.key}</th>
                <td dir="auto">{f.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {ev.body && (
        <div className="doc">
          {ev.body.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      )}
      {ev.rows && (
        <div>
          {ev.rows.map((r, i) => (
            <div className="log-row" key={i}>
              <span>{r.time}</span>
              <span>{r.text}</span>
            </div>
          ))}
        </div>
      )}
      {ev.points && (
        <div className="col">
          <table className="meta-table">
            <tbody>
              {ev.points.map((p) => (
                <tr key={p.label}>
                  <th scope="row">{p.label}</th>
                  <td>{formatLatLon(p, 4)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!lite && (
            <WorldMap
              mode="explore"
              showNames={false}
              markers={ev.points.map((p) => ({ id: p.label, lat: p.lat, lon: p.lon, label: p.label, tone: 'amber' }))}
              focus={focusFor(ev.points)}
            />
          )}
        </div>
      )}
    </div>
  );
}

function focusFor(points: { lat: number; lon: number }[]) {
  const lats = points.map((p) => p.lat);
  const lons = points.map((p) => p.lon);
  const span = Math.max(Math.max(...lats) - Math.min(...lats), (Math.max(...lons) - Math.min(...lons)) / 2, 1);
  const zoom = Math.max(1, Math.min(14, 90 / span / 1.6));
  return { lat: (Math.max(...lats) + Math.min(...lats)) / 2, lon: (Math.max(...lons) + Math.min(...lons)) / 2, zoom: points.length === 1 ? 8 : zoom };
}

export function EvidenceItem({ ev, caseId, active, onOpen }: { ev: Evidence; caseId: string; active?: boolean; onOpen: () => void }) {
  const { session } = useGame();
  const s = session(caseId);
  const Icon = KIND_ICON[ev.kind];
  const relevant = s?.relevant.includes(ev.id);
  const viewed = s?.viewed.includes(ev.id);
  return (
    <button className={`ev-item ${active ? 'active' : ''}`} onClick={onOpen} aria-current={active}>
      <span className="ev-icon">{ev.art ? <img src={artUrl(ev.art)} alt="" /> : <Icon size={18} />}</span>
      <span className="ev-text">
        <b>{ev.title}</b>
        <small>{KIND_LABEL()[ev.kind]}</small>
      </span>
      <span className="ev-flags">
        {relevant && <Star size={15} color="var(--amber)" fill="var(--amber)" aria-label={L("סומן כרלוונטי", "Marked relevant")} />}
        {!viewed && <span className="badge cyan">{L('חדש', 'NEW')}</span>}
      </span>
    </button>
  );
}

/** Full Evidence Center module: list, viewer, relevance flag and side-by-side comparison. */
export function EvidenceCenter({ scenario, openId, setOpenId }: { scenario: Scenario; openId: string | null; setOpenId: (id: string | null) => void }) {
  const { session, toggleRelevant, viewEvidence } = useGame();
  const [compare, setCompare] = useState<string | null>(null);
  const s = session(scenario.id);
  const current = scenario.evidence.find((e) => e.id === openId) ?? scenario.evidence[0];
  const other = compare ? scenario.evidence.find((e) => e.id === compare) : null;

  const open = (id: string) => {
    sound.play('open');
    setOpenId(id);
    viewEvidence(scenario.id, id);
  };

  return (
    <div className="ev-center">
      <div className="panel ev-center-list">
        <div className="panel-title">
          {L(<><Database size={16} /> ראיות ({scenario.evidence.length})</>, <><Database size={16} /> Evidence ({scenario.evidence.length})</>)}
        </div>
        <div className="ev-list">
          {scenario.evidence.map((ev) => (
            <EvidenceItem key={ev.id} ev={ev} caseId={scenario.id} active={current?.id === ev.id} onOpen={() => open(ev.id)} />
          ))}
        </div>
        <p className="small dim" style={{ marginTop: 12, marginBottom: 0 }}>
          {L('★ סמנו ראיה כרלוונטית כדי לבחור אותה מראש לדוח הסופי.', '★ Mark evidence as relevant to pre-select it for your final report.')}
        </p>
      </div>
      {current && (
        <div style={{ minWidth: 0 }} className="col">
          <div className={other ? 'compare' : ''}>
            <EvidencePane
              ev={current}
              caseId={scenario.id}
              relevant={!!s?.relevant.includes(current.id)}
              onToggle={() => toggleRelevant(scenario.id, current.id)}
              compareControl={
                <select
                  className="select"
                  style={{ width: 'auto', minHeight: 36 }}
                  value={compare ?? ''}
                  aria-label={L("השוואה עם", "Compare with")}
                  onChange={(e) => {
                    setCompare(e.target.value || null);
                    if (e.target.value) viewEvidence(scenario.id, e.target.value);
                  }}
                >
                  <option value="">{L('השוואה עם…', 'Compare with…')}</option>
                  {scenario.evidence
                    .filter((e) => e.id !== current.id)
                    .map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.title}
                      </option>
                    ))}
                </select>
              }
            />
            {other && (
              <EvidencePane
                ev={other}
                caseId={scenario.id}
                lite
                relevant={!!s?.relevant.includes(other.id)}
                onToggle={() => toggleRelevant(scenario.id, other.id)}
                compareControl={
                  <button className="btn small ghost" onClick={() => setCompare(null)} aria-label={L("סגירת ההשוואה", "Close comparison")}>
                    <X size={16} /> {L('סגירה', 'Close')}
                  </button>
                }
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function EvidencePane({
  ev,
  caseId,
  relevant,
  onToggle,
  compareControl,
  lite,
}: {
  ev: Evidence;
  caseId: string;
  relevant: boolean;
  onToggle: () => void;
  compareControl?: React.ReactNode;
  lite?: boolean;
}) {
  const Icon = KIND_ICON[ev.kind];
  return (
    <div className="viewer rise">
      <div className="viewer-head">
        <Icon size={18} color="var(--cyan)" />
        <h3>{ev.title}</h3>
        <span className="badge">{KIND_LABEL()[ev.kind]}</span>
        <span className="spacer" />
        <button className={`btn small ${relevant ? 'success' : ''}`} onClick={onToggle} aria-pressed={relevant}>
          <Star size={15} fill={relevant ? 'currentColor' : 'none'} /> {relevant ? L('רלוונטי', 'Relevant') : L('סימון כרלוונטי', 'Mark relevant')}
        </button>
        {!lite && <Columns2 size={16} className="hide-mobile" color="var(--text-3)" aria-hidden="true" />}
        {compareControl}
      </div>
      <div className="viewer-body">
        <p className="muted small">{ev.summary}</p>
        <EvidenceBody ev={ev} caseId={caseId} lite={lite} />
      </div>
    </div>
  );
}
