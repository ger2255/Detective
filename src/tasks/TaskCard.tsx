import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  Flag,
  GripVertical,
  Lightbulb,
  MapPin,
  Send,
  X,
  XCircle,
  Ban,
  Undo2,
  FileText,
} from 'lucide-react';
import type { LatLon, Task, TaskState } from '../game/types';
import type { CheckResult } from '../game/check';
import { HINT_PENALTY, REVEAL_AFTER, taskPoints } from '../scoring/score';
import { seededShuffle } from '../utils/geo-math';
import { WorldMap } from '../map/WorldMap';
import { DeductionBoard } from './DeductionBoard';
import { artUrl } from '../evidence/art';
import { ConfirmDialog, Modal } from '../components/ui';
import { sound } from '../audio/sound';
import { L } from '../i18n';

const EMPTY: TaskState = { status: 'open', wrong: 0, hints: 0, earned: 0 };

const SCORE_LABEL = (): Record<Task['score'], string> => ({
  identification: L('זיהוי', 'Identification'),
  geo: L('גאוגרפיה', 'Geography'),
  evidence: L('ניתוח ראיות', 'Evidence analysis'),
  timeline: L('ציר זמן', 'Timeline'),
  reasoning: L('היסק', 'Reasoning'),
  conclusion: L('מסקנה', 'Conclusion'),
});

function initialDraft(task: Task, state: TaskState): unknown {
  if (state.answer !== undefined) return state.answer;
  switch (task.type) {
    case 'choice':
    case 'mapCountry':
    case 'flag':
    case 'elimination':
      return [];
    case 'mapPin':
      return null;
    case 'match':
      return {};
    case 'timeline': {
      let order = seededShuffle(task.items, task.id).map((i) => i.id);
      if (order.every((id, i) => id === task.order[i])) order = [...order.slice(1), order[0]];
      return order;
    }
    case 'deduction':
      return [];
  }
}

function isAnswerReady(task: Task, draft: unknown): boolean {
  switch (task.type) {
    case 'choice':
    case 'mapCountry':
    case 'flag':
      return (draft as string[]).length > 0;
    case 'mapPin':
      return !!draft;
    case 'match':
      return Object.keys(task.pairs).every((k) => (draft as Record<string, string>)[k]);
    case 'timeline':
      return true;
    case 'deduction':
      return (draft as unknown[]).length > 0;
    case 'elimination':
      return (draft as string[]).length > 0;
  }
}

export interface TaskCardProps {
  task: Task;
  state?: TaskState;
  onCheck: (answer: unknown) => CheckResult;
  onHint: () => void;
  onReveal: () => void;
  onOpenEvidence?: (id: string) => void;
  evidenceTitle?: (id: string) => string;
  index?: number;
}

export function TaskCard({ task, state = EMPTY, onCheck, onHint, onReveal, onOpenEvidence, evidenceTitle, index }: TaskCardProps) {
  const [draft, setDraft] = useState<unknown>(() => initialDraft(task, state));
  const [feedback, setFeedback] = useState<CheckResult | null>(null);
  const [confirmReveal, setConfirmReveal] = useState(false);
  const done = state.status !== 'open';

  // When revealed or solved elsewhere, show the stored answer.
  useEffect(() => {
    if (done && state.answer !== undefined) setDraft(state.answer);
  }, [done, state.answer]);

  const check = () => {
    const r = onCheck(draft);
    setFeedback(r);
  };

  const hintsShown = task.hints.slice(0, state.hints);
  const canHint = !done && state.hints < task.hints.length;
  const canReveal = !done && state.wrong >= REVEAL_AFTER;

  return (
    <section className={`task ${state.status}`} id={`task-${task.id}`} aria-labelledby={`task-title-${task.id}`}>
      <div className="task-head">
        {state.status === 'solved' ? (
          <CheckCircle2 size={20} color="var(--green)" />
        ) : state.status === 'revealed' ? (
          <Eye size={20} color="var(--amber)" />
        ) : (
          <span className="badge cyan mono">{index !== undefined ? `#${index + 1}` : L('משימה', 'TASK')}</span>
        )}
        <h3 id={`task-title-${task.id}`}>{task.title}</h3>
        <span className="spacer" />
        <span className="badge">{SCORE_LABEL()[task.score]}</span>
        <span className={`badge mono ${state.status === 'solved' ? 'green' : state.status === 'revealed' ? 'amber' : ''}`}>
          {L(<>{state.status === 'solved' ? `+${state.earned}` : state.status === 'revealed' ? '0' : taskPoints(task)} נק׳</>, <>{state.status === 'solved' ? `+${state.earned}` : state.status === 'revealed' ? '0' : taskPoints(task)} pts</>)}
        </span>
      </div>
      <div className="task-body">
        <p className="task-prompt">{task.prompt}</p>
        {task.evidenceRefs && onOpenEvidence && (
          <div className="row small" style={{ marginBottom: 12 }}>
            <span className="dim">{L('ראיות רלוונטיות:', 'Relevant evidence:')}</span>
            {task.evidenceRefs.map((id) => (
              <button key={id} className="btn small ghost" onClick={() => onOpenEvidence(id)}>
                <FileText size={14} /> {evidenceTitle?.(id) ?? id}
              </button>
            ))}
          </div>
        )}
        <TaskInput task={task} draft={draft} setDraft={setDraft} disabled={done} solved={done} />
        {hintsShown.map((h, i) => (
          <div className="feedback hint" key={i}>
            <Lightbulb size={18} style={{ flex: 'none' }} />
            <span>
              {L(<><b>רמז {i + 1}:</b> {h}</>, <><b>Hint {i + 1}:</b> {h}</>)}
            </span>
          </div>
        ))}
        {feedback && !done && (
          <div className={`feedback ${feedback.correct ? 'ok' : 'bad'}`} role="status">
            {feedback.correct ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
            <span>{feedback.message}</span>
          </div>
        )}
        {done && (
          <div className={`feedback ${state.status === 'solved' ? 'ok' : 'info'}`} role="status">
            {state.status === 'solved' ? <CheckCircle2 size={18} style={{ flex: 'none' }} /> : <Eye size={18} style={{ flex: 'none' }} />}
            <span>
              <b>{state.status === 'solved' ? L('נפתר. ', 'Solved. ') : L('התשובה נחשפה. ', 'Answer revealed. ')}</b>
              {task.explanation}
            </span>
          </div>
        )}
      </div>
      {!done && (
        <div className="task-foot">
          <button className="btn primary" onClick={check} disabled={!isAnswerReady(task, draft)}>
            <Send size={16} /> {L('בדיקת התשובה', 'Check answer')}
          </button>
          <button
            className="btn"
            onClick={() => {
              onHint();
            }}
            disabled={!canHint}
            title={L(`כל רמז עולה ${HINT_PENALTY} נקודות`, `Each hint costs ${HINT_PENALTY} points`)}
          >
            {L(<><Lightbulb size={16} /> רמז {canHint ? `(−${HINT_PENALTY})` : ''}</>, <><Lightbulb size={16} /> Hint {canHint ? `(−${HINT_PENALTY})` : ''}</>)}
          </button>
          <span className="spacer" />
          {L(<>{state.wrong > 0 && <span className="small dim">ניסיונות שגויים: {state.wrong}</span>}</>, <>{state.wrong > 0 && <span className="small dim">Attempts: {state.wrong} wrong</span>}</>)}
          {canReveal && (
            <button className="btn ghost" onClick={() => setConfirmReveal(true)}>
              <Eye size={16} /> {L('חשיפת התשובה', 'Reveal answer')}
            </button>
          )}
        </div>
      )}
      {confirmReveal && (
        <ConfirmDialog
          title={L("לחשוף את התשובה?", "Reveal the answer?")}
          message={<p>{L('תראו את הפתרון ואת ההסבר, אבל המשימה הזאת תקבל 0 נקודות.', 'You will see the solution and the explanation, but this task will score 0 points.')}</p>}
          confirmLabel={L("חשיפה", "Reveal")}
          onCancel={() => setConfirmReveal(false)}
          onConfirm={() => {
            setConfirmReveal(false);
            onReveal();
          }}
        />
      )}
    </section>
  );
}

function TaskInput({ task, draft, setDraft, disabled, solved }: { task: Task; draft: unknown; setDraft: (d: unknown) => void; disabled: boolean; solved: boolean }) {
  switch (task.type) {
    case 'choice':
      return (
        <ChoiceInput
          options={task.options}
          multi={!!task.multi}
          value={draft as string[]}
          onChange={setDraft}
          disabled={disabled}
          correct={solved ? task.correct : undefined}
        />
      );
    case 'flag':
      return <FlagInput task={task} value={draft as string[]} onChange={setDraft} disabled={disabled} />;
    case 'match':
      return <MatchInput task={task} value={draft as Record<string, string>} onChange={setDraft} disabled={disabled} />;
    case 'timeline':
      return <TimelineInput task={task} value={draft as string[]} onChange={setDraft} disabled={disabled} />;
    case 'mapCountry': {
      const sel = draft as string[];
      const single = task.correct.length === 1;
      return (
        <div>
          <WorldMap
            mode="country"
            focus={task.focus}
            selected={solved ? [] : sel}
            highlight={solved ? Object.fromEntries(task.correct.map((id) => [id, 'correct'])) : undefined}
            disabled={disabled}
            showNames={false}
            onToggleCountry={(id) => {
              sound.play('click');
              if (single) setDraft(sel[0] === id ? [] : [id]);
              else setDraft(sel.includes(id) ? sel.filter((x) => x !== id) : [...sel, id]);
            }}
          />
          <div className="row small" style={{ marginTop: 8 }}>
            <MapPin size={14} color="var(--cyan)" />
            <span className="muted">
              {solved
                ? L('המדינות הנכונות מסומנות בירוק.', 'Correct countries are highlighted in green.')
                : single
                  ? sel.length
                    ? L('נבחרה מדינה. הקישו עליה שוב כדי לבטל, או הקישו על מדינה אחרת.', 'Country selected. Tap it again to clear, or tap another country.')
                    : L('הקישו על מדינה כדי לבחור בה. גררו כדי להזיז; צבטו, גללו או השתמשו בכפתורים כדי לשנות את הגודל.', 'Tap a country to select it. Drag to pan; pinch, scroll or use the buttons to zoom.')
                  : L(`נבחרו ${sel.length} מתוך ${task.correct.length} מדינות. הקישו שוב על מדינה שנבחרה כדי להסיר אותה.`, `${sel.length} of ${task.correct.length} countries selected. Tap a selected country again to remove it.`)}
            </span>
            {!solved && sel.length > 0 && (
              <button className="btn small ghost" onClick={() => setDraft([])}>
                <Undo2 size={14} /> {L('ניקוי', 'Clear')}
              </button>
            )}
          </div>
        </div>
      );
    }
    case 'mapPin':
      return (
        <div>
          <WorldMap
            mode="pin"
            focus={task.focus}
            pin={draft as LatLon | null}
            disabled={disabled}
            showNames={false}
            markers={solved ? [{ id: 'target', ...task.target, label: L('היעד', 'Target'), tone: 'green' }] : []}
            onPin={(p) => {
              sound.play('click');
              setDraft(p);
            }}
          />
          <div className="row small muted" style={{ marginTop: 8 }}>
            <MapPin size={14} color="var(--red)" />
            {solved ? L('הסמן הירוק מראה את המיקום המדויק.', 'The green marker shows the exact location.') : L('הקישו או לחצו על המפה כדי לנעוץ את הסיכה. הגדילו לדיוק; אפשר להזיז את הסיכה בהקשה נוספת.', 'Tap or click the map to drop the pin. Zoom in for precision — the pin can be moved by tapping again.')}
          </div>
          {!disabled && <CoordinateEntry onPlace={(p) => setDraft(p)} />}
        </div>
      );
    case 'deduction': {
      const links = draft as [string, string][];
      const label = (id: string) => task.nodes.find((n) => n.id === id)?.label ?? id;
      return (
        <div>
          <DeductionBoard nodes={task.nodes} links={links} onChange={(l) => setDraft(l)} locked={disabled} good={solved} />
          {!disabled && <LinkForm nodes={task.nodes} links={links} onChange={(l) => setDraft(l)} />}
          <div className="board-links" aria-label={L("חיבורים", "Connections")}>
            {links.length === 0 && <span className="small dim">{L('עדיין אין חיבורים.', 'No connections yet.')}</span>}
            {links.map((l) => (
              <span className="link-chip" key={l.join('|')}>
                <span>
                  {label(l[0])} ↔ {label(l[1])}
                </span>
                {!disabled && (
                  <button aria-label={L("הסרת החיבור", "Remove connection")} onClick={() => setDraft(links.filter((x) => x !== l))}>
                    <X size={14} />
                  </button>
                )}
              </span>
            ))}
          </div>
        </div>
      );
    }
    case 'elimination': {
      const out = draft as string[];
      return (
        <div className="options">
          {task.theories.map((t) => {
            const gone = out.includes(t.id);
            const survivor = disabled && t.id === task.keep;
            return (
              <button
                key={t.id}
                className={`option ${gone ? 'flagged' : ''} ${survivor ? 'correct' : ''}`}
                aria-pressed={gone}
                disabled={disabled}
                onClick={() => {
                  sound.play('click');
                  setDraft(gone ? out.filter((x) => x !== t.id) : [...out, t.id]);
                }}
              >
                <span className="mark">{gone ? <Ban size={14} /> : survivor ? <Check size={14} /> : null}</span>
                <span style={{ textDecoration: gone ? 'line-through' : 'none', opacity: gone ? 0.75 : 1 }}>
                  {t.label}
                  {disabled && t.detail && <span className="small muted" style={{ display: 'block', textDecoration: 'none' }}>{t.detail}</span>}
                </span>
              </button>
            );
          })}
          {!disabled && <div className="small dim">{L('הקישו על תאוריה כדי לפסול אותה. הקישו שוב כדי להחזיר אותה.', 'Tap a theory to eliminate it. Tap again to restore it.')}</div>}
        </div>
      );
    }
  }
}

/** Keyboard-friendly pin placement by typing decimal coordinates. */
function CoordinateEntry({ onPlace }: { onPlace: (p: LatLon) => void }) {
  const [lat, setLat] = useState('');
  const [lon, setLon] = useState('');
  const la = Number(lat);
  const lo = Number(lon);
  const valid = lat.trim() !== '' && lon.trim() !== '' && Number.isFinite(la) && Number.isFinite(lo) && Math.abs(la) <= 90 && Math.abs(lo) <= 180;
  return (
    <form
      className="row small"
      style={{ marginTop: 10 }}
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) {
          sound.play('click');
          onPlace({ lat: la, lon: lo });
        }
      }}
    >
      <span className="dim">{L('או הזינו קואורדינטות (עשרוניות; דרום ומערב שליליים):', 'Or enter coordinates (decimal, S and W negative):')}</span>
      <input className="input" style={{ width: 120 }} inputMode="decimal" dir="ltr" placeholder={L('קו רוחב', 'Latitude')} aria-label={L('קו רוחב', 'Latitude')} value={lat} onChange={(e) => setLat(e.target.value)} />
      <input className="input" style={{ width: 120 }} inputMode="decimal" dir="ltr" placeholder={L('קו אורך', 'Longitude')} aria-label={L('קו אורך', 'Longitude')} value={lon} onChange={(e) => setLon(e.target.value)} />
      <button className="btn small" type="submit" disabled={!valid}>
        <MapPin size={14} /> {L('נעיצת סיכה', 'Place pin')}
      </button>
    </form>
  );
}

/** Accessible alternative to tapping cards on the deduction board. */
function LinkForm({ nodes, links, onChange }: { nodes: { id: string; label: string }[]; links: [string, string][]; onChange: (l: [string, string][]) => void }) {
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const key = (x: string, y: string) => [x, y].sort().join('|');
  const exists = links.some((l) => key(l[0], l[1]) === key(a, b));
  return (
    <form
      className="row small"
      style={{ marginTop: 10 }}
      onSubmit={(e) => {
        e.preventDefault();
        if (a && b && a !== b && !exists) {
          sound.play('click');
          onChange([...links, [a, b]]);
          setA('');
          setB('');
        }
      }}
    >
      <span className="dim">{L('או חברו מתוך רשימה:', 'Or connect from a list:')}</span>
      <select className="select" style={{ width: 'auto', flex: '1 1 160px' }} value={a} onChange={(e) => setA(e.target.value)} aria-label={L("כרטיס ראשון", "First card")}>
        <option value="">{L('כרטיס ראשון…', 'First card…')}</option>
        {nodes.map((n) => (
          <option key={n.id} value={n.id}>
            {n.label}
          </option>
        ))}
      </select>
      <select className="select" style={{ width: 'auto', flex: '1 1 160px' }} value={b} onChange={(e) => setB(e.target.value)} aria-label={L("כרטיס שני", "Second card")}>
        <option value="">{L('כרטיס שני…', 'Second card…')}</option>
        {nodes
          .filter((n) => n.id !== a)
          .map((n) => (
            <option key={n.id} value={n.id}>
              {n.label}
            </option>
          ))}
      </select>
      <button className="btn small" type="submit" disabled={!a || !b || a === b || exists}>
        {L('חיבור', 'Connect')}
      </button>
    </form>
  );
}

export function ChoiceInput({
  options,
  multi,
  value,
  onChange,
  disabled,
  correct,
}: {
  options: { id: string; label: string; detail?: string }[];
  multi: boolean;
  value: string[];
  onChange: (v: string[]) => void;
  disabled?: boolean;
  correct?: string[];
}) {
  return (
    <div className="options" role={multi ? 'group' : 'radiogroup'}>
      {options.map((o) => {
        const on = value.includes(o.id);
        return (
          <button
            key={o.id}
            className={`option ${multi ? '' : 'radio'} ${correct?.includes(o.id) ? 'correct' : ''}`}
            aria-pressed={on}
            disabled={disabled}
            onClick={() => {
              sound.play('click');
              if (multi) onChange(on ? value.filter((x) => x !== o.id) : [...value, o.id]);
              else onChange([o.id]);
            }}
          >
            <span className="mark">{on ? <Check size={14} /> : null}</span>
            <span>
              {o.label}
              {o.detail && <span className="small muted" style={{ display: 'block' }}>{o.detail}</span>}
            </span>
          </button>
        );
      })}
      {multi && !disabled && <div className="small dim">{L('בחרו את כל התשובות הנכונות.', 'Select all that apply.')}</div>}
    </div>
  );
}

function FlagInput({ task, value, onChange, disabled }: { task: Extract<Task, { type: 'flag' }>; value: string[]; onChange: (v: string[]) => void; disabled: boolean }) {
  return (
    <div className="options">
      {task.items.map((it) => {
        const on = value.includes(it.id);
        return (
          <button
            key={it.id}
            className={`option ${on ? 'flagged' : ''} ${disabled && task.correct.includes(it.id) ? 'flagged' : ''}`}
            aria-pressed={on}
            disabled={disabled}
            onClick={() => {
              sound.play('click');
              onChange(on ? value.filter((x) => x !== it.id) : [...value, it.id]);
            }}
          >
            <span className="mark">{on || (disabled && task.correct.includes(it.id)) ? <Flag size={13} /> : null}</span>
            <span className="flag-row">
              <span className="k">
                {it.source !== 'EXIF' && it.source !== 'GPS' ? <span className="dim">{it.source} · </span> : null}
                {it.key}
              </span>
              <span className="v" dir="auto">{it.value}</span>
            </span>
          </button>
        );
      })}
      {!disabled && <div className="small dim">{L('הקישו על שורה כדי לסמן אותה כחשודה. הקישו שוב כדי לבטל את הסימון.', 'Tap a row to flag it as suspicious. Tap again to un-flag.')}</div>}
    </div>
  );
}

function MatchInput({
  task,
  value,
  onChange,
  disabled,
}: {
  task: Extract<Task, { type: 'match' }>;
  value: Record<string, string>;
  onChange: (v: Record<string, string>) => void;
  disabled: boolean;
}) {
  const [zoom, setZoom] = useState<string | null>(null);
  const right = useMemo(() => seededShuffle(task.right, task.id + 'r'), [task]);
  return (
    <div>
      {task.left.map((l) => (
        <div className="match-row" key={l.id}>
          <div className="match-left">
            {l.art && (
              <img src={artUrl(l.art)} alt={l.label} onClick={() => setZoom(l.art!)} loading="lazy" />
            )}
            <b className="small">{l.label}</b>
          </div>
          <select
            className={`select ${disabled ? 'ok' : ''}`}
            value={value[l.id] ?? ''}
            disabled={disabled}
            aria-label={L(`התאמה עבור ${l.label}`, `Match for ${l.label}`)}
            onChange={(e) => onChange({ ...value, [l.id]: e.target.value })}
          >
            <option value="">{L('בחירה…', 'Choose…')}</option>
            {right.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label}
              </option>
            ))}
          </select>
        </div>
      ))}
      {zoom && (
        <Modal title={L("תצוגה מקדימה של התצלום", "Photo preview")} onClose={() => setZoom(null)} wide>
          <img src={artUrl(zoom)} alt="" style={{ width: '100%', borderRadius: 8 }} />
        </Modal>
      )}
    </div>
  );
}

function TimelineInput({
  task,
  value,
  onChange,
  disabled,
}: {
  task: Extract<Task, { type: 'timeline' }>;
  value: string[];
  onChange: (v: string[]) => void;
  disabled: boolean;
}) {
  const [picked, setPicked] = useState<string | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const itemRefs = useRef(new Map<string, HTMLDivElement>());
  const item = (id: string) => task.items.find((i) => i.id === id)!;

  const move = (from: number, to: number) => {
    if (to < 0 || to >= value.length || from === to) return;
    const next = [...value];
    const [x] = next.splice(from, 1);
    next.splice(to, 0, x);
    onChange(next);
  };

  const onHandleDown = (e: React.PointerEvent, id: string) => {
    if (disabled) return;
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setDragId(id);
  };
  const onHandleMove = (e: React.PointerEvent) => {
    if (!dragId) return;
    const from = value.indexOf(dragId);
    let target = from;
    value.forEach((id, i) => {
      const el = itemRefs.current.get(id);
      if (!el || id === dragId) return;
      const r = el.getBoundingClientRect();
      const mid = r.top + r.height / 2;
      if (i > from && e.clientY > mid) target = i;
      if (i < from && e.clientY < mid && target === from) target = i;
    });
    if (target !== from) move(from, target);
  };

  return (
    <div className="timeline-list" onPointerMove={onHandleMove} onPointerUp={() => setDragId(null)} onPointerCancel={() => setDragId(null)}>
      {value.map((id, i) => {
        const it = item(id);
        return (
          <div
            key={id}
            ref={(el) => {
              if (el) itemRefs.current.set(id, el);
            }}
            className={`tl-item ${picked === id ? 'picked' : ''} ${dragId === id ? 'dragging' : ''}`}
            onClick={() => {
              if (disabled) return;
              if (!picked) setPicked(id);
              else if (picked === id) setPicked(null);
              else {
                move(value.indexOf(picked), i);
                setPicked(null);
              }
            }}
            tabIndex={disabled ? -1 : 0}
            onKeyDown={(e) => {
              if (disabled) return;
              if (e.key === 'ArrowUp' && e.altKey) {
                e.preventDefault();
                move(i, i - 1);
              }
              if (e.key === 'ArrowDown' && e.altKey) {
                e.preventDefault();
                move(i, i + 1);
              }
            }}
            aria-label={L(`מיקום ${i + 1}: ${it.label}`, `Position ${i + 1}: ${it.label}`)}
          >
            {!disabled && (
              <span className="tl-handle" onPointerDown={(e) => onHandleDown(e, id)} onClick={(e) => e.stopPropagation()} aria-hidden="true">
                <GripVertical size={18} />
              </span>
            )}
            <span className="tl-index">{i + 1}</span>
            <span className="tl-text">
              <b>{it.label}</b>
              {it.detail && <small>{it.detail}</small>}
            </span>
            {!disabled && (
              <span className="tl-moves">
                <button
                  className="btn"
                  aria-label={L(`הזזת ${it.label} למעלה`, `Move ${it.label} up`)}
                  disabled={i === 0}
                  onClick={(e) => {
                    e.stopPropagation();
                    move(i, i - 1);
                  }}
                >
                  <ChevronUp size={18} />
                </button>
                <button
                  className="btn"
                  aria-label={L(`הזזת ${it.label} למטה`, `Move ${it.label} down`)}
                  disabled={i === value.length - 1}
                  onClick={(e) => {
                    e.stopPropagation();
                    move(i, i + 1);
                  }}
                >
                  <ChevronDown size={18} />
                </button>
              </span>
            )}
          </div>
        );
      })}
      {!disabled && (
        <div className="small dim">{L('גררו את הידית, השתמשו בחצים, או הקישו על אירוע ואז על המיקום שאליו הוא צריך לעבור. מקלדת: Alt + ↑/↓.', 'Drag the handle, use the arrows, or tap an event and then tap the position it should move to. Keyboard: Alt + ↑/↓.')}</div>
      )}
    </div>
  );
}

export function Section({ title, icon, children, right }: { title: string; icon?: ReactNode; children: ReactNode; right?: ReactNode }) {
  return (
    <div className="panel">
      <div className="panel-title">
        {icon}
        {title}
        <span className="spacer" />
        {right}
      </div>
      {children}
    </div>
  );
}
