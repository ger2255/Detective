import { useMemo, useState } from 'react';
import { Play, FolderOpen, Briefcase, Trophy, BookOpen, Settings } from 'lucide-react';
import { geoNaturalEarth1, geoPath, geoGraticule10 } from 'd3-geo';
import { useGame } from '../game/GameContext';
import { ConfirmDialog, LanguageToggle, Logo } from '../components/ui';
import { countries } from '../map/geo';
import { hasProgress } from '../storage/save';
import { sound } from '../audio/sound';
import { L } from '../i18n';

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
      <LanguageToggle className="lang-toggle" />
      <div className="title-card rise">
        <Logo size={96} className="title-logo" />
        <h1 className="title-main">{L('בלש דיגיטלי', 'DIGITAL DETECTIVE')}</h1>
        <div className="title-sub">{L('חקירה גלובלית', 'GLOBAL INVESTIGATION')}</div>
        <p className="title-tag">{L('״התבוננו. נתחו. חברו את הראיות. פתרו את התעלומה.״', '“Observe. Analyze. Connect the Evidence. Solve the Mystery.”')}</p>
        <div className="title-menu">
          <button className="btn primary" onClick={click(startNew)}>
            <Play size={18} /> {L('משחק חדש', 'Start new game')}
          </button>
          <button className="btn" onClick={click(cont)} disabled={!progress}>
            <FolderOpen size={18} /> {L('המשך חקירה', 'Continue investigation')}
          </button>
          <button className="btn" onClick={click(() => (progress ? go('missions') : go('newgame', 'missions')))}>
            <Briefcase size={18} /> {L('בחירת משימה', 'Select mission')}
          </button>
          <button className="btn" onClick={click(() => go('achievements'))}>
            <Trophy size={18} /> {L('הישגים', 'Achievements')}
          </button>
          <button className="btn" onClick={click(() => go('instructions'))}>
            <BookOpen size={18} /> {L('הוראות המשחק', 'Game instructions')}
          </button>
          <button className="btn" onClick={click(() => go('settings'))}>
            <Settings size={18} /> {L('הגדרות', 'Settings')}
          </button>
        </div>
        <div className="title-foot">
          {progress ? L(`ברוכים השבים, ${save.player!.name}.`, `Welcome back, ${save.player!.name}.`) : L('שחקן יחיד · עובד גם בלי חיבור לאינטרנט · ההתקדמות נשמרת אוטומטית', 'Single-player · Works offline · Progress saves automatically')}
        </div>
        <footer className="credit">{L('נוצר ע"י גרשון רביד באמצעות Claude Code.', 'Created by Gershon Ravid using Claude Code.')}</footer>
      </div>
      {confirm && (
        <ConfirmDialog
          title={L("להתחיל משחק חדש?", "Start a new game?")}
          message={<p>{L('התחלת משחק חדש מוחקת את ההתקדמות, הניקוד וההישגים הנוכחיים שלכם. ההגדרות נשמרות.', 'Starting a new game erases your current progress, scores and achievements. Your settings are kept.')}</p>}
          confirmLabel={L("להתחיל מחדש", "Start over")}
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
