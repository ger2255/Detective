import { CheckCircle2, XCircle, RotateCcw, FolderOpen, Home, FileCheck2 } from 'lucide-react';
import { useGame } from '../game/GameContext';
import { Shell } from '../components/Shell';
import { getScenario } from '../scenarios';
import { formatDuration } from '../utils/geo-math';
import { Progress } from '../components/ui';
import { GRADE_LABEL } from '../i18n';

export function Results() {
  const { param, save, go, openCase } = useGame();
  const s = param ? getScenario(param) : undefined;
  const r = s ? save.results[s.id] : undefined;
  if (!s || !r) {
    return (
      <Shell title="לא נמצא דוח">
        <button className="btn" onClick={() => go('dashboard')}>
          לוח הבקרה
        </button>
      </Shell>
    );
  }
  const b = r.last;
  const grade = b.grade;
  const lines: [string, number, number][] = [
    ['נכונות (זיהוי וגאוגרפיה)', b.correctness, b.correctnessMax],
    ['ניתוח ובחירת ראיות', b.evidence, b.evidenceMax],
    ['היסק לוגי (ציר זמן והיסק)', b.reasoning, b.reasoningMax],
    ['מסקנה סופית', b.conclusion, b.conclusionMax],
    ['בונוס זמן', b.timeBonus, b.timeBonusMax],
  ];
  return (
    <Shell title="דוח החקירה" kicker={`${s.caseNumber} · ${s.title}`} back={false}>
      <div className="grid cols-2" style={{ alignItems: 'start' }}>
        <div className="panel rise">
          <div className="row" style={{ gap: 18 }}>
            <div className={`medal ${grade}`} aria-label={`ציון: ${GRADE_LABEL[grade]}`}>
              {grade === 'none' ? 'ללא מדליה' : `בלש\n${GRADE_LABEL[grade]}`}
            </div>
            <div style={{ minWidth: 0 }}>
              <div className="kicker">ניקוד סופי</div>
              <div className="score-big">{b.total}</div>
              <div className="muted mono">
                מתוך {b.max} · {b.percent}%
              </div>
            </div>
          </div>
          <div style={{ marginTop: 16 }}>
            <Progress value={b.percent} label="אחוז הניקוד" />
          </div>
          <div className={`feedback ${b.conclusionCorrect ? 'ok' : 'bad'}`} style={{ marginTop: 16 }}>
            {b.conclusionCorrect ? <CheckCircle2 size={18} style={{ flex: 'none' }} /> : <XCircle size={18} style={{ flex: 'none' }} />}
            <span>
              <b>{b.conclusionCorrect ? 'המסקנה אושרה. ' : 'המסקנה נדחתה. '}</b>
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
              <FolderOpen size={16} /> המשימה הבאה
            </button>
            <button className="btn" onClick={() => openCase(s.id)}>
              <RotateCcw size={16} /> משחק חוזר בתיק
            </button>
            <button className="btn ghost" onClick={() => go('dashboard')}>
              <Home size={16} /> לוח הבקרה
            </button>
          </div>
        </div>
        <div className="panel rise">
          <div className="panel-title">
            <FileCheck2 size={16} /> הערכה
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
            <span>רמזים שנוצלו</span>
            <b>
              {b.hintsUsed} (−{b.hintPenalty})
            </b>
          </div>
          <div className="score-line">
            <span>ניסיונות שגויים</span>
            <b>{b.wrongAnswers}</b>
          </div>
          <div className="score-line">
            <span>זמן החקירה</span>
            <b>{formatDuration(b.elapsedMs)}</b>
          </div>
          <div className="score-line">
            <span>זמן יעד</span>
            <b>{s.parMinutes}:00</b>
          </div>
          <div className="score-line" style={{ borderBottom: 0 }}>
            <span>השיא שלכם</span>
            <b>
              {r.bestScore} ({GRADE_LABEL[r.bestGrade]})
            </b>
          </div>
          <p className="small dim" style={{ marginBottom: 0 }}>
            ציונים: זהב ≥ 90% · כסף ≥ 70% · ארד ≥ 50%. הקנסות על רמזים ועל תשובות שגויות כבר נוכו מכל משימה.
          </p>
        </div>
      </div>
    </Shell>
  );
}
