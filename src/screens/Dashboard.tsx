import { Briefcase, Compass, Trophy, BarChart3, BookOpen, Settings, Database, Globe2, User, Play, FolderOpen, Award, ScanSearch, Star } from 'lucide-react';
import { useGame } from '../game/GameContext';
import { Shell } from '../components/Shell';
import { AchIcon, GradeBadge, Progress } from '../components/ui';
import { SCENARIOS } from '../scenarios';
import { WorldMap, type MapMarker } from '../map/WorldMap';
import { rankFor, totalScore } from '../scoring/rank';
import { ACHIEVEMENTS } from '../scoring/achievements';
import { Tutorial } from './NewGame';
import { artUrl } from '../evidence/art';
import { formatDuration } from '../utils/geo-math';
import { DIFFICULTY_LABEL } from '../i18n';

export function Dashboard() {
  const { save, go, openCase, beginCase, finishTutorial } = useGame();
  const player = save.player;
  const rank = rankFor(save);
  const done = SCENARIOS.filter((s) => save.results[s.id]).length;
  const current = save.currentMission ? SCENARIOS.find((s) => s.id === save.currentMission && !save.sessions[s.id]?.submitted) : undefined;
  const unlocked = ACHIEVEMENTS.filter((a) => save.achievements[a.id]);
  const recent = [...unlocked].sort((a, b) => save.achievements[b.id] - save.achievements[a.id]).slice(0, 3);
  const sessions = Object.values(save.sessions);
  const relevantMarks = sessions.reduce((a, s) => a + s.relevant.length, 0);

  const markers: MapMarker[] = SCENARIOS.filter((s) => s.region !== 'Worldwide').map((s) => ({
    id: s.id,
    lat: s.coords.lat,
    lon: s.coords.lon,
    label: s.caseNumber,
    tone: save.results[s.id] ? 'green' : s.id === current?.id ? 'amber' : 'cyan',
  }));

  if (!player) return null;

  return (
    <Shell back={false}>
      <div className="dash">
        {/* Profile */}
        <section className="panel span-5">
          <div className="panel-title">
            <User size={16} /> פרופיל החוקר
          </div>
          <div className="profile">
            <div className="avatar">{player.name.slice(0, 1).toUpperCase()}</div>
            <div style={{ minWidth: 0 }}>
              <h2 style={{ margin: 0, overflowWrap: 'anywhere' }}>{player.name}</h2>
              <div className="row" style={{ gap: 6, marginTop: 4 }}>
                <span className={`badge ${rank.id === 'trainee' ? 'cyan' : rank.id}`}>{rank.title}</span>
                <span className="badge mono">{totalScore(save)} נק׳</span>
              </div>
            </div>
          </div>
          {rank.next && <p className="small muted" style={{ margin: '12px 0 0' }}>{rank.next}</p>}
        </section>

        {/* Progress */}
        <section className="panel span-7">
          <div className="panel-title">
            <Briefcase size={16} /> התקדמות החקירות
            <span className="spacer" />
            <span className="mono small muted">
              {done} / {SCENARIOS.length} תיקים
            </span>
          </div>
          <Progress value={(done / SCENARIOS.length) * 100} label="תיקים שהושלמו" />
          <div className="row" style={{ marginTop: 14 }}>
            {current ? (
              <button className="btn primary" onClick={() => beginCase(current.id)}>
                <Play size={16} /> המשך: {current.title}
              </button>
            ) : (
              <button className="btn primary" onClick={() => go('missions')}>
                <FolderOpen size={16} /> בחירת משימה
              </button>
            )}
            <button className="btn" onClick={() => go('explorer')}>
              <Compass size={16} /> סיור עולמי
            </button>
          </div>
        </section>

        {/* Missions */}
        <section className="panel span-8">
          <div className="panel-title">
            <FolderOpen size={16} /> משימות זמינות
            <span className="spacer" />
            <button className="btn small ghost" onClick={() => go('missions')}>
              הצגת הכול
            </button>
          </div>
          <div className="ev-list">
            {SCENARIOS.map((s) => {
              const r = save.results[s.id];
              const inProgress = save.sessions[s.id] && !save.sessions[s.id].submitted;
              return (
                <button key={s.id} className="ev-item" onClick={() => openCase(s.id)}>
                  <span className="ev-icon" style={{ width: 64, height: 40 }}>
                    <img src={artUrl(s.coverArt)} alt="" />
                  </span>
                  <span className="ev-text">
                    <b>
                      {s.caseNumber} · {s.title}
                    </b>
                    <small>
                      {s.location} · {DIFFICULTY_LABEL[s.difficulty]}
                    </small>
                  </span>
                  <span className="ev-flags">
                    {r ? <GradeBadge grade={r.bestGrade} /> : inProgress ? <span className="badge amber">בתהליך</span> : <span className="badge cyan">חדש</span>}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Navigation */}
        <section className="panel span-4">
          <div className="panel-title">
            <Compass size={16} /> הלשכה
          </div>
          <div className="nav-tiles">
            <button className="tile" onClick={() => go('missions')}>
              <Briefcase size={22} />
              <b>משימות</b>
              <small>חמישה תיקים</small>
            </button>
            <button className="tile" onClick={() => go('explorer')}>
              <Compass size={22} />
              <b>סיור עולמי</b>
              <small>שש יבשות</small>
            </button>
            <button className="tile" onClick={() => go('achievements')}>
              <Trophy size={22} />
              <b>הישגים</b>
              <small>
                {unlocked.length} / {ACHIEVEMENTS.length}
              </small>
            </button>
            <button className="tile" onClick={() => go('stats')}>
              <BarChart3 size={22} />
              <b>סטטיסטיקה</b>
              <small>דירוג</small>
            </button>
            <button className="tile" onClick={() => go('instructions')}>
              <BookOpen size={22} />
              <b>הוראות</b>
              <small>איך משחקים</small>
            </button>
            <button className="tile" onClick={() => go('settings')}>
              <Settings size={22} />
              <b>הגדרות</b>
              <small>צליל, טקסט</small>
            </button>
          </div>
        </section>

        {/* World map */}
        <section className="panel span-8">
          <div className="panel-title">
            <Globe2 size={16} /> מפת העולם: מיקומי התיקים
          </div>
          <WorldMap mode="explore" markers={markers} showNames />
          <div className="row small muted" style={{ marginTop: 8 }}>
            <span className="badge cyan">פתוח</span>
            <span className="badge amber">בתהליך</span>
            <span className="badge green">סגור</span>
            <span className="dim">DD-2045 משתרע על פני העולם כולו.</span>
          </div>
        </section>

        {/* Evidence center */}
        <section className="panel span-4">
          <div className="panel-title">
            <Database size={16} /> ניהול ראיות
          </div>
          <div className="stat-grid">
            <div className="stat">
              <b>{save.stats.evidenceOpened}</b>
              <span>פריטים שנבדקו</span>
            </div>
            <div className="stat">
              <b>{save.stats.hotspotsFound}</b>
              <span>פרטים שנמצאו</span>
            </div>
            <div className="stat">
              <b>{relevantMarks}</b>
              <span>סומנו כרלוונטיים</span>
            </div>
          </div>
          <div className="col" style={{ marginTop: 12, gap: 6 }}>
            {current ? (
              <button className="btn block" onClick={() => beginCase(current.id)}>
                <ScanSearch size={16} /> פתיחת הראיות של {current.caseNumber}
              </button>
            ) : (
              <span className="small dim">פתחו תיק כדי לבחון את הראיות שלו.</span>
            )}
          </div>
        </section>

        {/* Achievements */}
        <section className="panel span-6">
          <div className="panel-title">
            <Award size={16} /> הישגים
            <span className="spacer" />
            <button className="btn small ghost" onClick={() => go('achievements')}>
              הכול
            </button>
          </div>
          <Progress value={(unlocked.length / ACHIEVEMENTS.length) * 100} label="הישגים" />
          <div className="col" style={{ marginTop: 12, gap: 8 }}>
            {recent.length === 0 && <span className="small dim">עדיין אין הישגים. סיימו את המדריך או סגרו תיק.</span>}
            {recent.map((a) => (
              <div className="ach unlocked" key={a.id}>
                <span className="ach-icon">
                  <AchIcon name={a.icon} />
                </span>
                <div>
                  <b>{a.title}</b>
                  <div className="small muted">{a.description}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Stats */}
        <section className="panel span-6">
          <div className="panel-title">
            <BarChart3 size={16} /> סטטיסטיקת חקירות
            <span className="spacer" />
            <button className="btn small ghost" onClick={() => go('stats')}>
              פרטים
            </button>
          </div>
          <div className="stat-grid">
            <div className="stat">
              <b>{save.stats.casesCompleted}</b>
              <span>דוחות שהוגשו</span>
            </div>
            <div className="stat">
              <b>{save.stats.correctAnswers}</b>
              <span>תשובות נכונות</span>
            </div>
            <div className="stat">
              <b>{save.stats.wrongAnswers}</b>
              <span>תשובות שגויות</span>
            </div>
            <div className="stat">
              <b>{save.stats.hintsUsed}</b>
              <span>רמזים</span>
            </div>
            <div className="stat">
              <b>{formatDuration(save.stats.playMs)}</b>
              <span>זמן חקירה</span>
            </div>
            <div className="stat">
              <b>
                <Star size={16} /> {Object.keys(save.explorer).length}
              </b>
              <span>יבשות</span>
            </div>
          </div>
        </section>
      </div>
      {!save.tutorialDone && <Tutorial onDone={finishTutorial} />}
    </Shell>
  );
}
