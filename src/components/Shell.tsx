import type { ReactNode } from 'react';
import { ArrowLeft, ArrowRight, Home, Settings as SettingsIcon, Volume2, VolumeX } from 'lucide-react';
import { useGame } from '../game/GameContext';
import { Logo } from './ui';
import { rankFor } from '../scoring/rank';
import { L, isRtl } from '../i18n';

export function Shell({ title, kicker, children, actions, back = true }: { title?: string; kicker?: string; children: ReactNode; actions?: ReactNode; back?: boolean }) {
  const { go, back: goBack, save, updateSettings } = useGame();
  const rank = rankFor(save);
  return (
    <div className="app">
      <header className="topbar">
        {back && (
          <button className="btn ghost icon-btn" onClick={goBack} aria-label={L("חזרה", "Back")}>
            {isRtl() ? <ArrowRight size={20} /> : <ArrowLeft size={20} />}
          </button>
        )}
        <button className="brand" onClick={() => go(save.player ? 'dashboard' : 'title')} aria-label={L("מסך הבית", "Home")}>
          <Logo />
          <span className="brand-text">
            <b>{L('בלש דיגיטלי', 'DIGITAL DETECTIVE')}</b>
            <small>{L('חקירה גלובלית', 'GLOBAL INVESTIGATION')}</small>
          </span>
        </button>
        <span className="spacer" />
        {save.player && (
          <span className="badge cyan hide-mobile" title={L("דרגת בלש", "Detective rank")}>
            {rank.title}
          </span>
        )}
        <button
          className="btn ghost icon-btn"
          onClick={() => updateSettings({ sound: !save.settings.sound })}
          aria-label={save.settings.sound ? L('השתקת הצליל', 'Mute sound') : L('הפעלת הצליל', 'Turn sound on')}
          title={save.settings.sound ? L('הצליל פועל', 'Sound on') : L('הצליל כבוי', 'Sound off')}
        >
          {save.settings.sound ? <Volume2 size={20} /> : <VolumeX size={20} />}
        </button>
        {save.player && (
          <button className="btn ghost icon-btn" onClick={() => go('dashboard')} aria-label={L("לוח הבקרה", "Dashboard")}>
            <Home size={20} />
          </button>
        )}
        <button className="btn ghost icon-btn" onClick={() => go('settings')} aria-label={L("הגדרות", "Settings")}>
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
