import { useMemo, useState } from 'react';
import { Compass, ArrowLeft, RotateCcw, Trophy, Globe2 } from 'lucide-react';
import { useGame } from '../game/GameContext';
import { Shell } from '../components/Shell';
import { Progress } from '../components/ui';
import { CONTINENTS, COUNTRIES } from '../scenarios/explorer/geo-data';
import { buildExplorerMission, EXPLORER_POINTS_PER_TASK } from '../scenarios/explorer/missions';
import type { Continent, TaskState } from '../game/types';
import { TaskCard } from '../tasks/TaskCard';
import { checkAnswer, solutionFor } from '../game/check';
import { earnedFor } from '../scoring/score';
import { WorldMap } from '../map/WorldMap';
import { sound } from '../audio/sound';
import { gradeFor } from '../scoring/score';
import { CONTINENT_LABEL, GRADE_LABEL } from '../i18n';

export function Explorer() {
  const { save } = useGame();
  const [active, setActive] = useState<{ continent: Continent; seed: string } | null>(null);
  if (active) return <ExplorerRun key={active.seed} continent={active.continent} seed={active.seed} onExit={() => setActive(null)} onAgain={() => setActive({ continent: active.continent, seed: `${active.continent}-${Date.now()}` })} />;
  return (
    <Shell title="סיור עולמי" kicker="משימות שטח גאוגרפיות">
      <p className="muted" style={{ maxWidth: 720 }}>
        חדדו את הכישורים הגאוגרפיים שלכם בכל יבשת: זהו מדינות וערי בירה, הכירו נקודות ציון, התאימו קואורדינטות ואתרו מקומות במפה. כל משימה
        שונה; שחקו שוב כדי לשפר את השיא שלכם.
      </p>
      <div className="mission-grid">
        {CONTINENTS.map((c) => {
          const r = save.explorer[c.id];
          const n = COUNTRIES.filter((x) => x.continent === c.id).length;
          return (
            <article className="mission" key={c.id}>
              <div style={{ padding: 10, paddingBottom: 0 }}>
                <WorldMap mode="explore" focus={c.focus} showNames={false} ariaLabel={`סקירה של ${CONTINENT_LABEL[c.id]}`} />
              </div>
              <div className="mission-body">
                <h3>{CONTINENT_LABEL[c.id]}</h3>
                <p className="small muted" style={{ margin: 0 }}>
                  {c.blurb} {n} מדינות במאגר השטח.
                </p>
                {r ? (
                  <div className="small">
                    שיא <b className="mono">{r.best}</b> / {r.max} · שוחק {r.plays} פעמים
                  </div>
                ) : (
                  <div className="small dim">עדיין לא נחקרה</div>
                )}
                <button className="btn primary block" onClick={() => setActive({ continent: c.id, seed: `${c.id}-${Date.now()}` })}>
                  <Compass size={16} /> {r ? 'סיור נוסף' : 'התחלת המשימה'}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </Shell>
  );
}

function ExplorerRun({ continent, seed, onExit, onAgain }: { continent: Continent; seed: string; onExit: () => void; onAgain: () => void }) {
  const { completeExplorer } = useGame();
  const tasks = useMemo(() => buildExplorerMission(continent, seed), [continent, seed]);
  const [states, setStates] = useState<Record<string, TaskState>>({});
  const [i, setI] = useState(0);
  const [finished, setFinished] = useState(false);
  const task = tasks[i];
  const st = states[task?.id] ?? { status: 'open', wrong: 0, hints: 0, earned: 0 };
  const max = tasks.length * EXPLORER_POINTS_PER_TASK;
  const score = Object.values(states).reduce((a, s) => a + (s.status === 'solved' ? s.earned : 0), 0);

  const finish = () => {
    const vals = Object.values(states);
    completeExplorer(
      continent,
      score,
      max,
      vals.filter((v) => v.status === 'solved').length,
      vals.reduce((a, v) => a + v.wrong, 0),
      vals.reduce((a, v) => a + v.hints, 0),
    );
    sound.play('complete');
    setFinished(true);
  };

  if (finished) {
    const pct = Math.round((score / max) * 100);
    const g = gradeFor(pct);
    return (
      <Shell title={`${CONTINENT_LABEL[continent]}: המשימה הושלמה`} kicker="סיור עולמי" back={false}>
        <div className="panel rise" style={{ maxWidth: 640 }}>
          <div className="row" style={{ gap: 18 }}>
            <div className={`medal ${g}`}>{g === 'none' ? 'המשיכו\nלסייר' : GRADE_LABEL[g]}</div>
            <div>
              <div className="kicker">ניקוד השטח</div>
              <div className="score-big">{score}</div>
              <div className="muted mono">
                מתוך {max} · {pct}%
              </div>
            </div>
          </div>
          <div className="row" style={{ marginTop: 18 }}>
            <button className="btn primary" onClick={onAgain}>
              <RotateCcw size={16} /> משימה חדשה ב{CONTINENT_LABEL[continent]}
            </button>
            <button className="btn" onClick={onExit}>
              <Globe2 size={16} /> בחירת יבשת
            </button>
          </div>
        </div>
      </Shell>
    );
  }

  return (
    <Shell title={`משימת שטח: ${CONTINENT_LABEL[continent]}`} kicker={`שאלה ${i + 1} מתוך ${tasks.length}`} back={false} actions={<span className="badge mono"><Trophy size={13} /> {score}</span>}>
      <div style={{ maxWidth: 900 }}>
        <div style={{ marginBottom: 14 }}>
          <Progress value={(i / tasks.length) * 100} label="התקדמות המשימה" />
        </div>
        <TaskCard
          key={task.id}
          task={task}
          index={i}
          state={st}
          onCheck={(answer) => {
            const r = checkAnswer(task, answer);
            sound.play(r.correct ? 'correct' : 'wrong');
            setStates((s) => {
              const cur = s[task.id] ?? st;
              return {
                ...s,
                [task.id]: r.correct ? { ...cur, status: 'solved', earned: earnedFor(task, cur.wrong, cur.hints), answer } : { ...cur, wrong: cur.wrong + 1, answer },
              };
            });
            return r;
          }}
          onHint={() => {
            sound.play('hint');
            setStates((s) => ({ ...s, [task.id]: { ...(s[task.id] ?? st), hints: (s[task.id] ?? st).hints + 1 } }));
          }}
          onReveal={() => setStates((s) => ({ ...s, [task.id]: { ...(s[task.id] ?? st), status: 'revealed', earned: 0, answer: solutionFor(task) } }))}
        />
        <div className="row">
          <button className="btn ghost" onClick={onExit}>
            נטישת המשימה
          </button>
          <span className="spacer" />
          {st.status !== 'open' &&
            (i < tasks.length - 1 ? (
              <button className="btn primary" onClick={() => setI(i + 1)}>
                השאלה הבאה <ArrowLeft size={16} />
              </button>
            ) : (
              <button className="btn primary" onClick={finish}>
                סיום המשימה <Trophy size={16} />
              </button>
            ))}
        </div>
      </div>
    </Shell>
  );
}
