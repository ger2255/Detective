import { CheckCircle2, XCircle, RotateCcw, FolderOpen, Home, FileCheck2 } from 'lucide-react';
import { useGame } from '../game/GameContext';
import { Shell } from '../components/Shell';
import { getScenario } from '../scenarios';
import { formatDuration } from '../utils/geo-math';
import { Progress } from '../components/ui';

export function Results() {
  const { param, save, go, openCase } = useGame();
  const s = param ? getScenario(param) : undefined;
  const r = s ? save.results[s.id] : undefined;
  if (!s || !r) {
    return (
      <Shell title="No report found">
        <button className="btn" onClick={() => go('dashboard')}>
          Dashboard
        </button>
      </Shell>
    );
  }
  const b = r.last;
  const grade = b.grade;
  const lines: [string, number, number][] = [
    ['Correctness (identification & geography)', b.correctness, b.correctnessMax],
    ['Evidence analysis & selection', b.evidence, b.evidenceMax],
    ['Logical reasoning (timeline & deduction)', b.reasoning, b.reasoningMax],
    ['Final conclusion', b.conclusion, b.conclusionMax],
    ['Time bonus', b.timeBonus, b.timeBonusMax],
  ];
  return (
    <Shell title="Investigation report" kicker={`${s.caseNumber} · ${s.title}`} back={false}>
      <div className="grid cols-2" style={{ alignItems: 'start' }}>
        <div className="panel rise">
          <div className="row" style={{ gap: 18 }}>
            <div className={`medal ${grade}`} aria-label={`Grade ${grade}`}>
              {grade === 'none' ? 'NO MEDAL' : `${grade.toUpperCase()}\nDETECTIVE`}
            </div>
            <div style={{ minWidth: 0 }}>
              <div className="kicker">Final score</div>
              <div className="score-big">{b.total}</div>
              <div className="muted mono">
                of {b.max} · {b.percent}%
              </div>
            </div>
          </div>
          <div style={{ marginTop: 16 }}>
            <Progress value={b.percent} label="Score percent" />
          </div>
          <div className={`feedback ${b.conclusionCorrect ? 'ok' : 'bad'}`} style={{ marginTop: 16 }}>
            {b.conclusionCorrect ? <CheckCircle2 size={18} style={{ flex: 'none' }} /> : <XCircle size={18} style={{ flex: 'none' }} />}
            <span>
              <b>{b.conclusionCorrect ? 'Conclusion confirmed. ' : 'Conclusion rejected. '}</b>
              {s.report.explanation}
            </span>
          </div>
          {b.conclusionCorrect && (
            <p className="muted" style={{ marginTop: 14 }}>
              {s.epilogue}
            </p>
          )}
          <div className="row" style={{ marginTop: 16 }}>
            <button className="btn primary" onClick={() => go('missions')}>
              <FolderOpen size={16} /> Next mission
            </button>
            <button className="btn" onClick={() => openCase(s.id)}>
              <RotateCcw size={16} /> Replay case
            </button>
            <button className="btn ghost" onClick={() => go('dashboard')}>
              <Home size={16} /> Dashboard
            </button>
          </div>
        </div>
        <div className="panel rise">
          <div className="panel-title">
            <FileCheck2 size={16} /> Evaluation
          </div>
          {lines.map(([label, v, max]) => (
            <div className="score-line" key={label}>
              <span>{label}</span>
              <b>
                {v} / {max}
              </b>
            </div>
          ))}
          <div className="score-line">
            <span>Hints used</span>
            <b>
              {b.hintsUsed} (−{b.hintPenalty})
            </b>
          </div>
          <div className="score-line">
            <span>Wrong attempts</span>
            <b>{b.wrongAnswers}</b>
          </div>
          <div className="score-line">
            <span>Time required</span>
            <b>{formatDuration(b.elapsedMs)}</b>
          </div>
          <div className="score-line">
            <span>Par time</span>
            <b>{s.parMinutes}:00</b>
          </div>
          <div className="score-line" style={{ borderBottom: 0 }}>
            <span>Best on record</span>
            <b>
              {r.bestScore} ({r.bestGrade})
            </b>
          </div>
          <p className="small dim" style={{ marginBottom: 0 }}>
            Grades: Gold ≥ 90% · Silver ≥ 70% · Bronze ≥ 50%. Hint and wrong-answer penalties are already deducted from each task.
          </p>
        </div>
      </div>
    </Shell>
  );
}
