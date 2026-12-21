import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Briefcase,
  Database,
  Microscope,
  Globe2,
  ListOrdered,
  Network,
  ClipboardCheck,
  Target,
  CheckCircle2,
  Circle,
  Eye,
  Timer,
  Lightbulb,
  Trophy,
  Send,
  Star,
  AlertTriangle,
} from 'lucide-react';
import { useGame, newSession } from '../game/GameContext';
import { getScenario } from '../scenarios';
import type { ModuleId, Scenario, Task } from '../game/types';
import { TaskCard, ChoiceInput } from '../tasks/TaskCard';
import { EvidenceCenter, EvidenceBody, EvidenceItem, KIND_LABEL } from '../evidence/EvidenceViewer';
import { WorldMap } from '../map/WorldMap';
import { DeductionBoard } from '../tasks/DeductionBoard';
import { ConfirmDialog, Logo, Modal, Progress } from '../components/ui';
import { formatDuration } from '../utils/geo-math';
import { maxScore } from '../scoring/score';
import { sound } from '../audio/sound';

const MODULES: { id: ModuleId; label: string; short: string; icon: typeof Briefcase }[] = [
  { id: 'case', label: 'Case File', short: 'Case', icon: Briefcase },
  { id: 'evidence', label: 'Evidence Center', short: 'Evidence', icon: Database },
  { id: 'analysis', label: 'Analysis', short: 'Analysis', icon: Microscope },
  { id: 'map', label: 'World Map', short: 'Map', icon: Globe2 },
  { id: 'timeline', label: 'Timeline', short: 'Timeline', icon: ListOrdered },
  { id: 'board', label: 'Deduction Board', short: 'Board', icon: Network },
  { id: 'report', label: 'Final Report', short: 'Report', icon: ClipboardCheck },
];

export function Workstation() {
  const { param, save, go, updateSession, tick } = useGame();
  const scenario = param ? getScenario(param) : undefined;
  const [module, setModule] = useState<ModuleId>('case');
  const [evOpen, setEvOpen] = useState<string | null>(null);
  const [evModal, setEvModal] = useState<string | null>(null);
  const session = scenario ? save.sessions[scenario.id] : undefined;

  // Make sure a session exists.
  useEffect(() => {
    if (scenario && !session) updateSession(scenario.id, () => newSession(scenario.id));
  }, [scenario, session, updateSession]);

  // Investigation timer (pauses when the tab is hidden).
  useEffect(() => {
    if (!scenario || session?.submitted) return;
    const t = window.setInterval(() => {
      if (document.visibilityState === 'visible') tick(scenario.id, 1000);
    }, 1000);
    return () => window.clearInterval(t);
  }, [scenario, session?.submitted, tick]);

  const switchTo = useCallback((m: ModuleId) => {
    sound.play('click');
    setModule(m);
    window.scrollTo({ top: 0 });
  }, []);

  // Keyboard shortcuts: 1–7 switch modules, E evidence, M map, R report.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest('input, textarea, select, [role="dialog"]') || e.ctrlKey || e.metaKey || e.altKey) return;
      const n = Number(e.key);
      if (n >= 1 && n <= MODULES.length) switchTo(MODULES[n - 1].id);
      else if (e.key === 'e' || e.key === 'E') switchTo('evidence');
      else if (e.key === 'm' || e.key === 'M') switchTo('map');
      else if (e.key === 'r' || e.key === 'R') switchTo('report');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [switchTo]);

  if (!scenario) {
    return (
      <div className="page">
        <p>Case not found.</p>
        <button className="btn" onClick={() => go('missions')}>
          Back to missions
        </button>
      </div>
    );
  }
  if (!session) return null;

  const tasksBy = (m: ModuleId) => scenario.tasks.filter((t) => t.module === m);
  const resolved = scenario.tasks.filter((t) => session.tasks[t.id] && session.tasks[t.id].status !== 'open').length;
  const earned = scenario.tasks.reduce((a, t) => a + (session.tasks[t.id]?.status === 'solved' ? session.tasks[t.id].earned : 0), 0);
  const hints = Object.values(session.tasks).reduce((a, t) => a + t.hints, 0);
  const openEvidence = (id: string) => {
    sound.play('open');
    setEvModal(id);
  };
  const pending = (m: ModuleId) => tasksBy(m).filter((t) => (session.tasks[t.id]?.status ?? 'open') === 'open').length;

  return (
    <div className="app">
      <header className="topbar">
        <button className="btn ghost icon-btn" onClick={() => go('dashboard')} aria-label="Exit to dashboard" title="Exit to dashboard (progress is saved)">
          <ArrowLeft size={20} />
        </button>
        <Logo size={28} />
        <div className="case-header" style={{ flex: 1 }}>
          <span className="badge cyan mono hide-mobile">{scenario.caseNumber}</span>
          <h2 style={{ overflowWrap: 'anywhere' }}>{scenario.title}</h2>
        </div>
        <span className="timer row" style={{ gap: 6 }} aria-label="Elapsed time">
          <Timer size={16} /> {formatDuration(session.elapsedMs)}
        </span>
        <span className="badge mono hide-mobile">
          <Trophy size={13} /> {earned}
        </span>
      </header>

      <div className="ws">
        <aside className="ws-col ws-left">
          <CaseFilePanel scenario={scenario} onGoTask={(t) => switchTo(t.module)} />
        </aside>

        <main className="ws-main">
          <nav className="ws-tabs" role="tablist" aria-label="Workstation modules">
            {MODULES.map((m, i) => {
              const Icon = m.icon;
              const p = m.id === 'case' || m.id === 'evidence' || m.id === 'report' ? 0 : pending(m.id);
              return (
                <button key={m.id} role="tab" aria-selected={module === m.id} className="ws-tab" onClick={() => switchTo(m.id)} title={`${m.label} (shortcut ${i + 1})`}>
                  <Icon size={16} /> {m.label}
                  {p > 0 && (
                    <span className="count" aria-label={`${p} open tasks`}>
                      {p}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div key={module} className="rise">
            {module === 'case' && (
              <div className="col" style={{ gap: 14 }}>
                <div className="hide-desktop">
                  <CaseFilePanel scenario={scenario} onGoTask={(t) => switchTo(t.module)} />
                </div>
                <Briefing scenario={scenario} />
                <div className="panel">
                  <div className="panel-title">
                    <Target size={16} /> Investigation progress
                  </div>
                  <Progress value={(resolved / scenario.tasks.length) * 100} label="Tasks resolved" />
                  <div className="row small muted" style={{ marginTop: 8 }}>
                    <span>
                      {resolved} / {scenario.tasks.length} tasks resolved
                    </span>
                    <span className="spacer" />
                    <span>
                      {earned} pts earned · {hints} hint{hints === 1 ? '' : 's'}
                    </span>
                  </div>
                  <div className="row" style={{ marginTop: 14 }}>
                    <button className="btn primary" onClick={() => switchTo('evidence')}>
                      <Database size={16} /> Examine the evidence
                    </button>
                    <button className="btn" onClick={() => switchTo('report')}>
                      <ClipboardCheck size={16} /> Final report
                    </button>
                  </div>
                </div>
              </div>
            )}

            {module === 'evidence' && <EvidenceCenter scenario={scenario} openId={evOpen} setOpenId={setEvOpen} />}

            {(module === 'analysis' || module === 'timeline') && (
              <TaskModule scenario={scenario} tasks={tasksBy(module)} openEvidence={openEvidence} empty="No tasks of this type in this case." />
            )}

            {module === 'map' && (
              <>
                <TaskModule scenario={scenario} tasks={tasksBy('map')} openEvidence={openEvidence} empty="" />
                <div className="panel">
                  <div className="panel-title">
                    <Globe2 size={16} /> Free exploration map
                  </div>
                  <p className="small muted">Hover or tap to explore. Country names are shown here, but not during identification tasks.</p>
                  <WorldMap mode="explore" markers={[{ id: 'case', ...scenario.coords, label: scenario.location, tone: 'cyan' }]} showNames />
                </div>
              </>
            )}

            {module === 'board' && (
              <>
                <TaskModule scenario={scenario} tasks={tasksBy('board')} openEvidence={openEvidence} empty="" />
                {tasksBy('board').length === 0 && <FreeBoard scenario={scenario} />}
              </>
            )}

            {module === 'report' && <ReportModule scenario={scenario} onGo={switchTo} />}
          </div>
        </main>

        <aside className="ws-col ws-right">
          <div className="panel">
            <div className="panel-title">
              <Database size={16} /> Quick evidence
            </div>
            <div className="ev-list">
              {scenario.evidence.map((ev) => (
                <EvidenceItem key={ev.id} ev={ev} caseId={scenario.id} onOpen={() => openEvidence(ev.id)} />
              ))}
            </div>
          </div>
          <div className="panel">
            <div className="panel-title">
              <Trophy size={16} /> Score
            </div>
            <div className="stat-grid">
              <div className="stat">
                <b>{earned}</b>
                <span>Points</span>
              </div>
              <div className="stat">
                <b>{maxScore(scenario)}</b>
                <span>Max</span>
              </div>
              <div className="stat">
                <b>{hints}</b>
                <span>Hints</span>
              </div>
            </div>
            <p className="small dim" style={{ margin: '10px 0 0' }}>
              Shortcuts: 1–7 modules · E evidence · M map · R report · Esc close
            </p>
          </div>
        </aside>
      </div>

      <nav className="ws-bottom" role="tablist" aria-label="Workstation modules">
        {MODULES.map((m) => {
          const Icon = m.icon;
          return (
            <button key={m.id} role="tab" aria-selected={module === m.id} onClick={() => switchTo(m.id)}>
              <Icon size={20} />
              {m.short}
            </button>
          );
        })}
      </nav>

      {evModal && (
        <EvidenceModal scenario={scenario} id={evModal} onClose={() => setEvModal(null)} />
      )}
    </div>
  );
}

function EvidenceModal({ scenario, id, onClose }: { scenario: Scenario; id: string; onClose: () => void }) {
  const { viewEvidence, toggleRelevant, session } = useGame();
  const ev = scenario.evidence.find((e) => e.id === id);
  useEffect(() => {
    if (ev) viewEvidence(scenario.id, ev.id);
  }, [ev, scenario.id, viewEvidence]);
  if (!ev) return null;
  const relevant = !!session(scenario.id)?.relevant.includes(ev.id);
  return (
    <Modal
      title={ev.title}
      onClose={onClose}
      wide
      icon={<span className="badge">{KIND_LABEL[ev.kind]}</span>}
      footer={
        <>
          <button className={`btn ${relevant ? 'success' : ''}`} onClick={() => toggleRelevant(scenario.id, ev.id)} aria-pressed={relevant}>
            <Star size={16} fill={relevant ? 'currentColor' : 'none'} /> {relevant ? 'Marked relevant' : 'Mark relevant'}
          </button>
          <button className="btn primary" onClick={onClose}>
            Done
          </button>
        </>
      }
    >
      <p className="muted small">{ev.summary}</p>
      <EvidenceBody ev={ev} caseId={scenario.id} />
    </Modal>
  );
}

function CaseFilePanel({ scenario, onGoTask }: { scenario: Scenario; onGoTask: (t: Task) => void }) {
  const { session } = useGame();
  const s = session(scenario.id);
  const resolved = scenario.tasks.filter((t) => s?.tasks[t.id] && s.tasks[t.id].status !== 'open').length;
  const status = s?.submitted ? 'Closed' : resolved === scenario.tasks.length ? 'Ready for report' : resolved > 0 ? 'In progress' : 'Open';
  return (
    <div className="panel">
      <div className="panel-title">
        <Briefcase size={16} /> Case file
      </div>
      <table className="meta-table" style={{ fontSize: '0.8rem' }}>
        <tbody>
          <tr>
            <th scope="row">Case no.</th>
            <td>{scenario.caseNumber}</td>
          </tr>
          <tr>
            <th scope="row">Title</th>
            <td>{scenario.title}</td>
          </tr>
          <tr>
            <th scope="row">Location</th>
            <td>{scenario.location}</td>
          </tr>
          <tr>
            <th scope="row">Difficulty</th>
            <td>{scenario.difficulty}</td>
          </tr>
          <tr>
            <th scope="row">Status</th>
            <td style={{ color: status === 'Ready for report' ? 'var(--green)' : 'var(--cyan)' }}>{status}</td>
          </tr>
        </tbody>
      </table>
      <div className="panel-title" style={{ marginTop: 14 }}>
        <Target size={16} /> Objectives
      </div>
      {scenario.objectives.map((o) => (
        <div className="objective" key={o}>
          <Target size={15} color="var(--text-3)" />
          <span>{o}</span>
        </div>
      ))}
      <div className="panel-title" style={{ marginTop: 14 }}>
        <ListOrdered size={16} /> Tasks
      </div>
      <div className="col" style={{ gap: 6 }}>
        {scenario.tasks.map((t) => {
          const st = s?.tasks[t.id]?.status ?? 'open';
          return (
            <button key={t.id} className={`task-list-item ${st}`} onClick={() => onGoTask(t)}>
              {st === 'solved' ? <CheckCircle2 size={17} color="var(--green)" /> : st === 'revealed' ? <Eye size={17} color="var(--amber)" /> : <Circle size={17} color="var(--text-3)" />}
              <span className="small" style={{ flex: 1 }}>
                {t.title}
              </span>
              <span className="dim small">{MODULES.find((m) => m.id === t.module)?.short}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Briefing({ scenario }: { scenario: Scenario }) {
  return (
    <div className="panel">
      <div className="panel-title">
        <Briefcase size={16} /> Briefing — {scenario.location}
      </div>
      {scenario.intro.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
    </div>
  );
}

function TaskModule({ scenario, tasks, openEvidence, empty }: { scenario: Scenario; tasks: Task[]; openEvidence: (id: string) => void; empty: string }) {
  const { session, submitAnswer, takeHint, revealTask } = useGame();
  const s = session(scenario.id);
  const title = (id: string) => scenario.evidence.find((e) => e.id === id)?.title ?? id;
  if (!tasks.length) return empty ? <div className="panel muted">{empty}</div> : null;
  return (
    <div>
      {tasks.map((t) => (
        <TaskCard
          key={t.id}
          task={t}
          index={scenario.tasks.indexOf(t)}
          state={s?.tasks[t.id]}
          onCheck={(a) => submitAnswer(scenario.id, t.id, a)}
          onHint={() => takeHint(scenario.id, t.id)}
          onReveal={() => revealTask(scenario.id, t.id)}
          onOpenEvidence={openEvidence}
          evidenceTitle={title}
        />
      ))}
    </div>
  );
}

/** Free-form board for cases without a scored deduction task. */
function FreeBoard({ scenario }: { scenario: Scenario }) {
  const { session, updateSession } = useGame();
  const nodes = useMemo(() => scenario.evidence.map((e) => ({ id: e.id, label: e.title })), [scenario]);
  const links = session(scenario.id)?.boardLinks ?? [];
  return (
    <div className="panel">
      <div className="panel-title">
        <Network size={16} /> Investigation board (free notes)
      </div>
      <p className="small muted">
        This case has no scored deduction task. Use the board to connect evidence and organise your theory. Your connections are saved.
      </p>
      <DeductionBoard nodes={nodes} links={links} onChange={(l) => updateSession(scenario.id, (s) => ({ ...s, boardLinks: l }))} />
    </div>
  );
}

function ReportModule({ scenario, onGo }: { scenario: Scenario; onGo: (m: ModuleId) => void }) {
  const { session, submitReport, go } = useGame();
  const s = session(scenario.id)!;
  const [cited, setCited] = useState<string[]>(() => s.relevant);
  const [conclusion, setConclusion] = useState<string[]>([]);
  const [confirm, setConfirm] = useState(false);
  const open = scenario.tasks.filter((t) => (s.tasks[t.id]?.status ?? 'open') === 'open');

  const submit = () => {
    submitReport(scenario.id, conclusion[0], cited);
    go('results', scenario.id);
  };

  return (
    <div className="col" style={{ gap: 14 }}>
      <div className="panel">
        <div className="panel-title">
          <ClipboardCheck size={16} /> Final case report — {scenario.caseNumber}
        </div>
        {open.length > 0 ? (
          <div className="feedback hint">
            <AlertTriangle size={18} style={{ flex: 'none' }} />
            <span>
              {open.length} task{open.length > 1 ? 's are' : ' is'} still unresolved ({open.map((t) => t.title).join(', ')}). Unresolved tasks score 0 points.{' '}
              <button className="btn small" onClick={() => onGo(open[0].module)} style={{ marginLeft: 6 }}>
                Go to task
              </button>
            </span>
          </div>
        ) : (
          <div className="feedback ok">
            <CheckCircle2 size={18} /> All investigation tasks are resolved. Select your supporting evidence and conclusion.
          </div>
        )}
      </div>

      <div className="panel">
        <div className="panel-title">
          <Database size={16} /> 1 · Supporting evidence
        </div>
        <p className="small muted">Cite the evidence that supports your conclusion. Irrelevant citations cost points.</p>
        <ChoiceInput
          multi
          options={scenario.evidence.map((e) => ({ id: e.id, label: e.title, detail: KIND_LABEL[e.kind] }))}
          value={cited}
          onChange={setCited}
        />
      </div>

      <div className="panel">
        <div className="panel-title">
          <Lightbulb size={16} /> 2 · Conclusion
        </div>
        <p className="task-prompt">{scenario.report.prompt}</p>
        <ChoiceInput multi={false} options={scenario.report.options} value={conclusion} onChange={setConclusion} />
        <div className="row" style={{ marginTop: 14 }}>
          <button className="btn primary" disabled={!conclusion.length || !cited.length} onClick={() => setConfirm(true)}>
            <Send size={16} /> Submit investigation
          </button>
          {(!conclusion.length || !cited.length) && <span className="small dim">Choose a conclusion and at least one piece of evidence.</span>}
        </div>
      </div>

      {confirm && (
        <ConfirmDialog
          title="Submit your report?"
          message={
            <p>
              Your conclusion and {cited.length} cited evidence item{cited.length === 1 ? '' : 's'} will be evaluated. The case will then be closed — you can replay it later from the mission list.
            </p>
          }
          confirmLabel="Submit report"
          onCancel={() => setConfirm(false)}
          onConfirm={submit}
        />
      )}
    </div>
  );
}
