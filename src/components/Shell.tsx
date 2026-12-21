import type { ReactNode } from 'react';
import { ArrowRight, Home, Settings as SettingsIcon, Volume2, VolumeX } from 'lucide-react';
import { useGame } from '../game/GameContext';
import { Logo } from './ui';
import { rankFor } from '../scoring/rank';

export function Shell({ title, kicker, children, actions, back = true }: { title?: string; kicker?: string; children: ReactNode; actions?: ReactNode; back?: boolean }) {
  const { go, back: goBack, save, updateSettings } = useGame();
  const rank = rankFor(save);
  return (
    <div className="app">
      <header className="topbar">
        {back && (
          <button className="btn ghost icon-btn" onClick={goBack} aria-label="חזרה">
            <ArrowRight size={20} />
          </button>
        )}
        <button className="brand" onClick={() => go(save.player ? 'dashboard' : 'title')} aria-label="מסך הבית">
          <Logo />
          <span className="brand-text">
            <b>בלש דיגיטלי</b>
            <small>חקירה גלובלית</small>
          </span>
        </button>
        <span className="spacer" />
        {save.player && (
          <span className="badge cyan hide-mobile" title="דרגת בלש">
            {rank.title}
          </span>
        )}
        <button
          className="btn ghost icon-btn"
          onClick={() => updateSettings({ sound: !save.settings.sound })}
          aria-label={save.settings.sound ? 'השתקת הצליל' : 'הפעלת הצליל'}
          title={save.settings.sound ? 'הצליל פועל' : 'הצליל כבוי'}
        >
          {save.settings.sound ? <Volume2 size={20} /> : <VolumeX size={20} />}
        </button>
        {save.player && (
          <button className="btn ghost icon-btn" onClick={() => go('dashboard')} aria-label="לוח הבקרה">
            <Home size={20} />
          </button>
        )}
        <button className="btn ghost icon-btn" onClick={() => go('settings')} aria-label="הגדרות">
          <SettingsIcon size={20} />
        </button>
      </header>
      <main className="page">
        {(title || actions) && (
          <div className="page-head">
            <div style={{ minWidth: 0 }}>
              {kicker && <div className="kicker">{kicker}</div>}
              {title && <h1>{title}</h1>}
            </div>
            <span className="spacer" />
            {actions}
          </div>
        )}
        {children}
      </main>
    </div>
  );
}
