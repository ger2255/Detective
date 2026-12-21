import { useMemo, useState } from 'react';
import { Play, FolderOpen, Briefcase, Trophy, BookOpen, Settings } from 'lucide-react';
import { geoNaturalEarth1, geoPath, geoGraticule10 } from 'd3-geo';
import { useGame } from '../game/GameContext';
import { ConfirmDialog, Logo } from '../components/ui';
import { countries } from '../map/geo';
import { hasProgress } from '../storage/save';
import { sound } from '../audio/sound';

function Backdrop() {
  const d = useMemo(() => {
    const proj = geoNaturalEarth1().fitExtent(
      [
        [0, 0],
        [1200, 620],
      ],
      { type: 'Sphere' },
    );
    const path = geoPath(proj);
    return { land: countries().map((f) => path(f) ?? '').join(' '), grat: path(geoGraticule10()) ?? '' };
  }, []);
  return (
    <svg className="title-bg" viewBox="0 0 1200 620" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <path d={d.grat} fill="none" stroke="rgba(42,212,255,0.08)" strokeWidth="0.6" />
      <path d={d.land} fill="rgba(29,53,87,0.55)" stroke="rgba(60,100,145,0.6)" strokeWidth="0.5" />
      {[
        [1010, 205],
        [610, 150],
        [395, 410],
        [480, 225],
        [660, 250],
      ].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="14" fill="none" stroke="#2ad4ff" strokeWidth="1" className="pulse" />
          <circle cx={x} cy={y} r="4" fill="#2ad4ff" />
        </g>
      ))}
    </svg>
  );
}

export function TitleScreen() {
  const { save, go, beginCase } = useGame();
  const [confirm, setConfirm] = useState(false);
  const progress = hasProgress(save);

  const click = (fn: () => void) => () => {
    sound.unlock();
    sound.play('click');
    fn();
  };

  const startNew = () => (progress ? setConfirm(true) : go('newgame'));
  const cont = () => {
    const cur = save.currentMission;
    if (cur && save.sessions[cur] && !save.sessions[cur].submitted) beginCase(cur);
    else go('dashboard');
  };

  return (
    <div className="title-screen">
      <Backdrop />
      <div className="title-card rise">
        <Logo size={96} className="title-logo" />
        <h1 className="title-main">בלש דיגיטלי</h1>
        <div className="title-sub">חקירה גלובלית</div>
        <p className="title-tag">״התבוננו. נתחו. חברו את הראיות. פתרו את התעלומה.״</p>
        <div className="title-menu">
          <button className="btn primary" onClick={click(startNew)}>
            <Play size={18} /> משחק חדש
          </button>
          <button className="btn" onClick={click(cont)} disabled={!progress}>
            <FolderOpen size={18} /> המשך חקירה
          </button>
          <button className="btn" onClick={click(() => (progress ? go('missions') : go('newgame', 'missions')))}>
            <Briefcase size={18} /> בחירת משימה
          </button>
          <button className="btn" onClick={click(() => go('achievements'))}>
            <Trophy size={18} /> הישגים
          </button>
          <button className="btn" onClick={click(() => go('instructions'))}>
            <BookOpen size={18} /> הוראות המשחק
          </button>
          <button className="btn" onClick={click(() => go('settings'))}>
            <Settings size={18} /> הגדרות
          </button>
        </div>
        <div className="title-foot">
          {progress ? `ברוכים השבים, ${save.player!.name}.` : 'שחקן יחיד · עובד גם בלי חיבור לאינטרנט · ההתקדמות נשמרת אוטומטית'}
        </div>
      </div>
      {confirm && (
        <ConfirmDialog
          title="להתחיל משחק חדש?"
          message={<p>התחלת משחק חדש מוחקת את ההתקדמות, הניקוד וההישגים הנוכחיים שלכם. ההגדרות נשמרות.</p>}
          confirmLabel="להתחיל מחדש"
          danger
          onCancel={() => setConfirm(false)}
          onConfirm={() => {
            setConfirm(false);
            go('newgame');
          }}
        />
      )}
    </div>
  );
}
