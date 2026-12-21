import { Briefcase, Compass, Trophy, BarChart3, BookOpen, Settings, Database, Globe2, User, Play, FolderOpen, Award, ScanSearch, Star } from 'lucide-react';
import { useGame } from '../game/GameContext';
import { Shell } from '../components/Shell';
import { AchIcon, GradeBadge, Progress } from '../components/ui';
import { scenarios } from '../scenarios';
import { WorldMap, type MapMarker } from '../map/WorldMap';
import { rankFor, totalScore } from '../scoring/rank';
import { ACHIEVEMENTS } from '../scoring/achievements';
import { Tutorial } from './NewGame';
import { artUrl } from '../evidence/art';
import { formatDuration } from '../utils/geo-math';
import { L, DIFFICULTY_LABEL } from '../i18n';

export function Dashboard() {
  const { save, go, openCase, beginCase, finishTutorial } = useGame();
  const player = save.player;
  const rank = rankFor(save);
  const done = scenarios().filter((s) => save.results[s.id]).length;
  const current = save.currentMission ? scenarios().find((s) => s.id === save.currentMission && !save.sessions[s.id]?.submitted) : undefined;
  const unlocked = ACHIEVEMENTS().filter((a) => save.achievements[a.id]);
  const recent = [...unlocked].sort((a, b) => save.achievements[b.id] - save.achievements[a.id]).slice(0, 3);
  const sessions = Object.values(save.sessions);
  const relevantMarks = sessions.reduce((a, s) => a + s.relevant.length, 0);

  const markers: MapMarker[] = scenarios().filter((s) => s.region !== 'Worldwide').map((s) => ({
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
            <User size={16} /> {L('פרופיל החוקר', 'Investigator profile')}
          </div>
          <div className="profile">
            <div className="avatar">{player.name.slice(0, 1).toUpperCase()}</div>
            <div style={{ minWidth: 0 }}>
              <h2 style={{ margin: 0, overflowWrap: 'anywhere' }}>{player.name}</h2>
              <div className="row" style={{ gap: 6, marginTop: 4 }}>
                <span className={`badge ${rank.id === 'trainee' ? 'cyan' : rank.id}`}>{rank.title}</span>
                {L(<><span className="badge mono">{totalScore(save)} נק׳</span></>, <><span className="badge mono">{totalScore(save)} pts</span></>)}
              </div>
            </div>
          </div>
          {rank.next && <p className="small muted" style={{ margin: '12px 0 0' }}>{rank.next}</p>}
        </section>

        {/* Progress */}
        <section className="panel span-7">
          <div className="panel-title">
            <Briefcase size={16} /> {L('התקדמות החקירות', 'Investigation progress')}
            <span className="spacer" />
            <span className="mono small muted">
              {L(<>{done} / {scenarios().length} תיקים</>, <>{done} / {scenarios().length} cases</>)}
            </span>
          </div>
          <Progress value={(done / scenarios().length) * 100} label={L("תיקים שהושלמו", "Cases completed")} />
          <div className="row" style={{ marginTop: 14 }}>
            {current ? (
              <button className="btn primary" onClick={() => beginCase(current.id)}>
                {L(<><Play size={16} /> המשך: {current.title}</>, <><Play size={16} /> Continue: {current.title}</>)}
              </button>
            ) : (
              <button className="btn primary" onClick={() => go('missions')}>
                <FolderOpen size={16} /> {L('בחירת משימה', 'Choose a mission')}
              </button>
            )}
            <button className="btn" onClick={() => go('explorer')}>
              <Compass size={16} /> {L('סיור עולמי', 'World Explorer')}
            </button>
          </div>
        </section>

        {/* Missions */}
        <section className="panel span-8">
          <div className="panel-title">
            <FolderOpen size={16} /> {L('משימות זמינות', 'Available missions')}
            <span className="spacer" />
            <button className="btn small ghost" onClick={() => go('missions')}>
              {L('הצגת הכול', 'View all')}
            </button>
          </div>
          <div className="ev-list">
            {scenarios().map((s) => {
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
                    {L(<>{r ? <GradeBadge grade={r.bestGrade} /> : inProgress ? <span className="badge amber">בתהליך</span> : <span className="badge cyan">חדש</span>}</>, <>{r ? <GradeBadge grade={r.bestGrade} /> : inProgress ? <span className="badge amber">In progress</span> : <span className="badge cyan">New</span>}</>)}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Navigation */}
        <section className="panel span-4">
          <div className="panel-title">
            <Compass size={16} /> {L('הלשכה', 'Bureau')}
          </div>
          <div className="nav-tiles">
            <button className="tile" onClick={() => go('missions')}>
              <Briefcase size={22} />
              <b>{L('משימות', 'Missions')}</b>
              <small>{L('חמישה תיקים', 'Five cases')}</small>
            </button>
            <button className="tile" onClick={() => go('explorer')}>
              <Compass size={22} />
              <b>{L('סיור עולמי', 'World Explorer')}</b>
              <small>{L('שש יבשות', 'Six continents')}</small>
            </button>
            <button className="tile" onClick={() => go('achievements')}>
              <Trophy size={22} />
              <b>{L('הישגים', 'Achievements')}</b>
              <small>
                {unlocked.length} / {ACHIEVEMENTS().length}
              </small>
            </button>
            <button className="tile" onClick={() => go('stats')}>
              <BarChart3 size={22} />
              <b>{L('סטטיסטיקה', 'Statistics')}</b>
              <small>{L('דירוג', 'Ranking')}</small>
            </button>
            <button className="tile" onClick={() => go('instructions')}>
              <BookOpen size={22} />
              <b>{L('הוראות', 'Instructions')}</b>
              <small>{L('איך משחקים', 'How to play')}</small>
            </button>
            <button className="tile" onClick={() => go('settings')}>
              <Settings size={22} />
              <b>{L('הגדרות', 'Settings')}</b>
              <small>{L('צליל, טקסט', 'Sound, text')}</small>
            </button>
          </div>
        </section>

        {/* World map */}
        <section className="panel span-8">
          <div className="panel-title">
            <Globe2 size={16} /> {L('מפת העולם: מיקומי התיקים', 'World map — case locations')}
          </div>
          <WorldMap mode="explore" markers={markers} showNames />
          <div className="row small muted" style={{ marginTop: 8 }}>
            <span className="badge cyan">{L('פתוח', 'Open')}</span>
            <span className="badge amber">{L('בתהליך', 'In progress')}</span>
            <span className="badge green">{L('סגור', 'Closed')}</span>
            <span className="dim">{L('DD-2045 משתרע על פני העולם כולו.', 'DD-2045 spans the whole world.')}</span>
          </div>
        </section>

        {/* Evidence center */}
        <section className="panel span-4">
          <div className="panel-title">
            <Database size={16} /> {L('ניהול ראיות', 'Evidence management')}
          </div>
          <div className="stat-grid">
            <div className="stat">
              <b>{save.stats.evidenceOpened}</b>
              <span>{L('פריטים שנבדקו', 'Items examined')}</span>
            </div>
            <div className="stat">
              <b>{save.stats.hotspotsFound}</b>
              <span>{L('פרטים שנמצאו', 'Details found')}</span>
            </div>
            <div className="stat">
              <b>{relevantMarks}</b>
              <span>{L('סומנו כרלוונטיים', 'Marked relevant')}</span>
            </div>
          </div>
          <div className="col" style={{ marginTop: 12, gap: 6 }}>
            {current ? (
              <button className="btn block" onClick={() => beginCase(current.id)}>
                {L(<><ScanSearch size={16} /> פתיחת הראיות של {current.caseNumber}</>, <><ScanSearch size={16} /> Open {current.caseNumber} evidence</>)}
              </button>
            ) : (
              <span className="small dim">{L('פתחו תיק כדי לבחון את הראיות שלו.', 'Open a case to examine its evidence.')}</span>
            )}
          </div>
        </section>

        {/* Achievements */}
        <section className="panel span-6">
          <div className="panel-title">
            <Award size={16} /> {L('הישגים', 'Achievements')}
            <span className="spacer" />
            <button className="btn small ghost" onClick={() => go('achievements')}>
              {L('הכול', 'All')}
            </button>
          </div>
          <Progress value={(unlocked.length / ACHIEVEMENTS().length) * 100} label={L("הישגים", "Achievements")} />
          <div className="col" style={{ marginTop: 12, gap: 8 }}>
            {recent.length === 0 && <span className="small dim">{L('עדיין אין הישגים. סיימו את המדריך או סגרו תיק.', 'No achievements yet — finish the tutorial or close a case.')}</span>}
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
            <BarChart3 size={16} /> {L('סטטיסטיקת חקירות', 'Investigation statistics')}
            <span className="spacer" />
            <button className="btn small ghost" onClick={() => go('stats')}>
              {L('פרטים', 'Details')}
            </button>
          </div>
          <div className="stat-grid">
            <div className="stat">
              <b>{save.stats.casesCompleted}</b>
              <span>{L('דוחות שהוגשו', 'Reports filed')}</span>
            </div>
            <div className="stat">
              <b>{save.stats.correctAnswers}</b>
              <span>{L('תשובות נכונות', 'Correct')}</span>
            </div>
            <div className="stat">
              <b>{save.stats.wrongAnswers}</b>
              <span>{L('תשובות שגויות', 'Wrong')}</span>
            </div>
            <div className="stat">
              <b>{save.stats.hintsUsed}</b>
              <span>{L('רמזים', 'Hints')}</span>
            </div>
            <div className="stat">
              <b>{formatDuration(save.stats.playMs)}</b>
              <span>{L('זמן חקירה', 'Case time')}</span>
            </div>
            <div className="stat">
              <b>
                <Star size={16} /> {Object.keys(save.explorer).length}
              </b>
              <span>{L('יבשות', 'Continents')}</span>
            </div>
          </div>
        </section>
      </div>
      {!save.tutorialDone && <Tutorial onDone={finishTutorial} />}
    </Shell>
  );
}
