import { CheckCircle2, XCircle, RotateCcw, FolderOpen, Home, FileCheck2 } from 'lucide-react';
import { useGame } from '../game/GameContext';
import { Shell } from '../components/Shell';
import { getScenario } from '../scenarios';
import { formatDuration } from '../utils/geo-math';
import { Progress } from '../components/ui';
import { L, GRADE_LABEL } from '../i18n';

export function Results() {
  const { param, save, go, openCase } = useGame();
  const s = param ? getScenario(param) : undefined;
  const r = s ? save.results[s.id] : undefined;
  if (!s || !r) {
    return (
      <Shell title={L("לא נמצא דוח", "No report found")}>
        <button className="btn" onClick={() => go('dashboard')}>
          {L('לוח הבקרה', 'Dashboard')}
        </button>
      </Shell>
    );
  }
  const b = r.last;
  const grade = b.grade;
  const lines: [string, number, number][] = [
    [L('נכונות (זיהוי וגאוגרפיה)', 'Correctness (identification & geography)'), b.correctness, b.correctnessMax],
    [L('ניתוח ובחירת ראיות', 'Evidence analysis & selection'), b.evidence, b.evidenceMax],
    [L('היסק לוגי (ציר זמן והיסק)', 'Logical reasoning (timeline & deduction)'), b.reasoning, b.reasoningMax],
    [L('מסקנה סופית', 'Final conclusion'), b.conclusion, b.conclusionMax],
    [L('בונוס זמן', 'Time bonus'), b.timeBonus, b.timeBonusMax],
  ];
  return (
    <Shell title={L("דוח החקירה", "Investigation report")} kicker={`${s.caseNumber} · ${s.title}`} back={false}>
      <div className="grid cols-2" style={{ alignItems: 'start' }}>
        <div className="panel rise">
          <div className="row" style={{ gap: 18 }}>
            <div className={`medal ${grade}`} aria-label={L(`ציון: ${GRADE_LABEL[grade]}`, `Grade ${grade}`)}>
              {grade === 'none' ? L('ללא מדליה', 'NO MEDAL') : L(`בלש\n${GRADE_LABEL[grade]}`, `${grade.toUpperCase()}\nDETECTIVE`)}
            </div>
            <div style={{ minWidth: 0 }}>
              <div className="kicker">{L('ניקוד סופי', 'Final score')}</div>
              <div className="score-big">{b.total}</div>
              <div className="muted mono">
                {L(<>מתוך {b.max} · {b.percent}%</>, <>of {b.max} · {b.percent}%</>)}
              </div>
            </div>
          </div>
          <div style={{ marginTop: 16 }}>
            <Progress value={b.percent} label={L("אחוז הניקוד", "Score percent")} />
          </div>
          <div className={`feedback ${b.conclusionCorrect ? 'ok' : 'bad'}`} style={{ marginTop: 16 }}>
            {b.conclusionCorrect ? <CheckCircle2 size={18} style={{ flex: 'none' }} /> : <XCircle size={18} style={{ flex: 'none' }} />}
            <span>
              <b>{b.conclusionCorrect ? L('המסקנה אושרה. ', 'Conclusion confirmed. ') : L('המסקנה נדחתה. ', 'Conclusion rejected. ')}</b>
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
              <FolderOpen size={16} /> {L('המשימה הבאה', 'Next mission')}
            </button>
            <button className="btn" onClick={() => openCase(s.id)}>
              <RotateCcw size={16} /> {L('משחק חוזר בתיק', 'Replay case')}
            </button>
            <button className="btn ghost" onClick={() => go('dashboard')}>
              <Home size={16} /> {L('לוח הבקרה', 'Dashboard')}
            </button>
          </div>
        </div>
        <div className="panel rise">
          <div className="panel-title">
            <FileCheck2 size={16} /> {L('הערכה', 'Evaluation')}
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
            <span>{L('רמזים שנוצלו', 'Hints used')}</span>
            <b>
              {b.hintsUsed} (−{b.hintPenalty})
            </b>
          </div>
          <div className="score-line">
            <span>{L('ניסיונות שגויים', 'Wrong attempts')}</span>
            <b>{b.wrongAnswers}</b>
          </div>
          <div className="score-line">
            <span>{L('זמן החקירה', 'Time required')}</span>
            <b>{formatDuration(b.elapsedMs)}</b>
          </div>
          <div className="score-line">
            <span>{L('זמן יעד', 'Par time')}</span>
            <b>{s.parMinutes}:00</b>
          </div>
          <div className="score-line" style={{ borderBottom: 0 }}>
            <span>{L('השיא שלכם', 'Best on record')}</span>
            <b>
              {r.bestScore} ({GRADE_LABEL[r.bestGrade]})
            </b>
          </div>
          <p className="small dim" style={{ marginBottom: 0 }}>
            {L('ציונים: זהב ≥ 90% · כסף ≥ 70% · ארד ≥ 50%. הקנסות על רמזים ועל תשובות שגויות כבר נוכו מכל משימה.', 'Grades: Gold ≥ 90% · Silver ≥ 70% · Bronze ≥ 50%. Hint and wrong-answer penalties are already deducted from each task.')}
          </p>
        </div>
      </div>
    </Shell>
  );
}
