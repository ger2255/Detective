import { useState } from 'react';
import { Play, RotateCcw, MapPin, Gauge, Clock, Target, Tag, FolderOpen } from 'lucide-react';
import { useGame } from '../game/GameContext';
import { Shell } from '../components/Shell';
import { ConfirmDialog, GradeBadge } from '../components/ui';
import { SCENARIOS, getScenario } from '../scenarios';
import { artUrl } from '../evidence/art';
import { formatDuration } from '../utils/geo-math';
import { maxScore } from '../scoring/score';
import type { Category } from '../game/types';
import { Briefing } from './Workstation';
import { DIFFICULTY_LABEL } from '../i18n';

export const CATEGORY_LABEL: Record<Category, string> = {
  forensics: 'זיהוי פורנזי דיגיטלי',
  osint: 'מודיעין גלוי (OSINT)',
  explorer: 'סיור עולמי',
  mystery: 'תעלומה',
  report: 'דוח סופי',
};

export function Missions() {
  const { save, openCase } = useGame();
  const [filter, setFilter] = useState<Category | 'all'>('all');
  const list = SCENARIOS.filter((s) => filter === 'all' || s.categories.includes(filter));
  return (
    <Shell title="בחירת משימה" kicker="ארכיון התיקים">
      <div className="ws-tabs" role="tablist" aria-label="סינון לפי קטגוריה" style={{ flexWrap: 'wrap' }}>
        {(['all', 'forensics', 'osint', 'explorer', 'mystery'] as const).map((c) => (
          <button key={c} role="tab" className="ws-tab" aria-selected={filter === c} onClick={() => setFilter(c)}>
            {c === 'all' ? 'כל התיקים' : CATEGORY_LABEL[c]}
          </button>
        ))}
      </div>
      <div className="mission-grid">
        {list.map((s) => {
          const r = save.results[s.id];
          const inProgress = save.sessions[s.id] && !save.sessions[s.id].submitted;
          return (
            <article className="mission rise" key={s.id}>
              <div className="mission-cover">
                <img src={artUrl(s.coverArt)} alt="" loading="lazy" />
                <span className="badge cyan mono case-no">{s.caseNumber}</span>
                <span className="grade">{r ? <GradeBadge grade={r.bestGrade} /> : inProgress ? <span className="badge amber">בתהליך</span> : null}</span>
              </div>
              <div className="mission-body">
                <h3>{s.title}</h3>
                <div className="row small muted" style={{ gap: 12 }}>
                  <span className="row" style={{ gap: 4 }}>
                    <MapPin size={14} /> {s.location}
                  </span>
                  <span className="row" style={{ gap: 4 }}>
                    <Gauge size={14} /> {DIFFICULTY_LABEL[s.difficulty]}
                  </span>
                </div>
                <p className="small" style={{ margin: 0 }}>
                  {s.tagline}
                </p>
                <div className="row" style={{ gap: 6 }}>
                  {s.categories
                    .filter((c) => c !== 'report')
                    .map((c) => (
                      <span className="badge" key={c}>
                        {CATEGORY_LABEL[c]}
                      </span>
                    ))}
                </div>
                {r && (
                  <div className="small muted">
                    שיא: <b className="mono">{r.bestScore}</b> / {maxScore(s)} · {r.bestPercent}% · הזמן הטוב ביותר {formatDuration(r.bestTimeMs)}
                  </div>
                )}
                <span className="spacer" />
                <button className="btn primary block" onClick={() => openCase(s.id)}>
                  {r ? <RotateCcw size={16} /> : inProgress ? <Play size={16} /> : <FolderOpen size={16} />}
                  {r ? 'משחק חוזר בתיק' : inProgress ? 'המשך התיק' : 'פתיחת תיק החקירה'}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </Shell>
  );
}

export function BriefingScreen() {
  const { param, save, beginCase, go } = useGame();
  const s = param ? getScenario(param) : undefined;
  const [confirm, setConfirm] = useState(false);
  if (!s) {
    return (
      <Shell title="התיק לא נמצא">
        <button className="btn" onClick={() => go('missions')}>
          חזרה למשימות
        </button>
      </Shell>
    );
  }
  const inProgress = save.sessions[s.id] && !save.sessions[s.id].submitted;
  const r = save.results[s.id];
  return (
    <Shell title={s.title} kicker={`${s.caseNumber} · ${s.location}`}>
      <div className="grid cols-2" style={{ alignItems: 'start' }}>
        <div className="col" style={{ gap: 16 }}>
          <div className="mission-cover" style={{ borderRadius: 12, border: '1px solid var(--line)' }}>
            <img src={artUrl(s.coverArt)} alt="" />
            <span className="badge cyan mono case-no">{s.caseNumber}</span>
          </div>
          <Briefing scenario={s} />
        </div>
        <div className="col" style={{ gap: 16 }}>
          <div className="panel">
            <div className="panel-title">
              <Target size={16} /> יעדי המשימה
            </div>
            <ol style={{ margin: 0, paddingInlineStart: '1.2em' }}>
              {s.objectives.map((o) => (
                <li key={o} style={{ marginBottom: 6 }}>
                  {o}
                </li>
              ))}
            </ol>
          </div>
          <div className="panel">
            <div className="panel-title">
              <Tag size={16} /> פרטי התיק
            </div>
            <div className="stat-grid">
              <div className="stat">
                <b>{DIFFICULTY_LABEL[s.difficulty]}</b>
                <span>רמת קושי</span>
              </div>
              <div className="stat">
                <b>{s.evidence.length}</b>
                <span>ראיות</span>
              </div>
              <div className="stat">
                <b>{s.tasks.length + 1}</b>
                <span>משימות</span>
              </div>
              <div className="stat">
                <b className="row" style={{ gap: 4 }}>
                  <Clock size={16} />
                  {s.parMinutes} דק׳
                </b>
                <span>זמן יעד</span>
              </div>
            </div>
            {r && (
              <p className="small muted" style={{ margin: '12px 0 0' }}>
                נסגר {r.completions} פעמים · שיא {r.bestScore} נק׳ <GradeBadge grade={r.bestGrade} />
              </p>
            )}
          </div>
          <div className="col">
            {inProgress ? (
              <>
                <button className="btn primary block" onClick={() => beginCase(s.id)}>
                  <Play size={18} /> המשך החקירה
                </button>
                <button className="btn block" onClick={() => setConfirm(true)}>
                  <RotateCcw size={18} /> התחלה מחדש מאפס
                </button>
              </>
            ) : (
              <button className="btn primary block" onClick={() => beginCase(s.id, true)}>
                <Play size={18} /> {r ? 'חקירה חוזרת' : 'תחילת החקירה'}
              </button>
            )}
          </div>
        </div>
      </div>
      {confirm && (
        <ConfirmDialog
          title="להתחיל את התיק מחדש?"
          message={<p>ההתקדמות הנוכחית שלכם בתיק (תשובות, רמזים וזמן) תימחק.</p>}
          confirmLabel="התחלה מחדש"
          danger
          onCancel={() => setConfirm(false)}
          onConfirm={() => {
            setConfirm(false);
            beginCase(s.id, true);
          }}
        />
      )}
    </Shell>
  );
}
