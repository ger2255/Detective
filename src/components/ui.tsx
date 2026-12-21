import { useEffect, useRef, type ReactNode } from 'react';
import {
  X,
  Award,
  CheckCircle2,
  AlertTriangle,
  Info,
  GraduationCap,
  FolderCheck,
  ScanSearch,
  Globe2,
  Medal,
  Crown,
  Brain,
  ShieldCheck,
  Timer,
  Eye,
  Compass,
  Map as MapIcon,
  Target,
  RotateCcw,
  Languages,
} from 'lucide-react';
import { useGame } from '../game/GameContext';
import type { Grade } from '../game/types';
import { sound } from '../audio/sound';
import { L, GRADE_LABEL } from '../i18n';

export function Logo({ size = 34, className = 'logo' }: { size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2ad4ff" />
          <stop offset="1" stopColor="#3b82f6" />
        </linearGradient>
      </defs>
      <circle cx="28" cy="28" r="20" fill="none" stroke="url(#lg)" strokeWidth="4" />
      <path d="M12 28h32M28 8c-7 6-7 34 0 40M28 8c7 6 7 34 0 40" fill="none" stroke="#2ad4ff" strokeWidth="1.6" opacity="0.6" />
      <circle cx="28" cy="28" r="5" fill="#2ad4ff" />
      <path d="M43 43l13 13" stroke="url(#lg)" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}

export function Modal({
  title,
  onClose,
  children,
  footer,
  wide,
  icon,
}: {
  title: ReactNode;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  wide?: boolean;
  icon?: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    ref.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);
  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal${wide ? ' wide' : ''}`} role="dialog" aria-modal="true" tabIndex={-1} ref={ref}>
        <div className="modal-head">
          {icon}
          <h2>{title}</h2>
          <button className="btn ghost icon-btn" onClick={onClose} aria-label={L("סגירה", "Close")}>
            <X size={20} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  );
}

export function ConfirmDialog({
  title,
  message,
  confirmLabel,
  danger,
  onConfirm,
  onCancel,
}: {
  title: string;
  message: ReactNode;
  confirmLabel: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Modal
      title={title}
      onClose={onCancel}
      icon={<AlertTriangle size={20} color={danger ? 'var(--red)' : 'var(--amber)'} />}
      footer={
        <>
          <button className="btn ghost" onClick={onCancel}>
            {L('ביטול', 'Cancel')}
          </button>
          <button className={`btn ${danger ? 'danger' : 'primary'}`} onClick={onConfirm}>
            {confirmLabel}
          </button>
        </>
      }
    >
      {message}
    </Modal>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className="toggle"
      onClick={() => {
        sound.play('click');
        onChange(!checked);
      }}
    />
  );
}

export function Toasts() {
  const { toasts, dismissToast } = useGame();
  return (
    <div className="toasts" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.tone}`} onClick={() => dismissToast(t.id)} role="status">
          {t.tone === 'achievement' ? (
            <Award size={22} color="var(--gold)" />
          ) : t.tone === 'success' ? (
            <CheckCircle2 size={20} color="var(--green)" />
          ) : t.tone === 'error' ? (
            <AlertTriangle size={20} color="var(--red)" />
          ) : (
            <Info size={20} color="var(--cyan)" />
          )}
          <div>
            <b>{t.title}</b>
            {t.body && <div className="small muted">{t.body}</div>}
          </div>
        </div>
      ))}
    </div>
  );
}

export function GradeBadge({ grade }: { grade: Grade }) {
  if (grade === 'none') return <span className="badge">{GRADE_LABEL.none}</span>;
  return <span className={`badge ${grade}`}>{GRADE_LABEL[grade]}</span>;
}

export function Progress({ value, label }: { value: number; label?: string }) {
  return (
    <div className="progress" role="progressbar" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <span style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}

const ACH_ICONS: Record<string, typeof Award> = {
  graduation: GraduationCap,
  'folder-check': FolderCheck,
  scan: ScanSearch,
  globe: Globe2,
  medal: Medal,
  crown: Crown,
  brain: Brain,
  'shield-check': ShieldCheck,
  timer: Timer,
  eye: Eye,
  compass: Compass,
  map: MapIcon,
  target: Target,
  rotate: RotateCcw,
};

export function AchIcon({ name, size = 22 }: { name: string; size?: number }) {
  const I = ACH_ICONS[name] ?? Award;
  return <I size={size} />;
}

/** Hebrew/English switch. Each option is written in its own language so it can be found in either. */
export function LanguageToggle({ className = '' }: { className?: string }) {
  const { save, updateSettings } = useGame();
  const lang = save.settings.language;
  const pick = (l: 'he' | 'en') => () => {
    if (l === lang) return;
    sound.play('click');
    updateSettings({ language: l });
  };
  return (
    <div className={`lang-switch ${className}`} role="group" aria-label={L('שפה', 'Language')}>
      <Languages size={16} aria-hidden="true" />
      <button type="button" className="btn small ghost" lang="he" aria-pressed={lang === 'he'} onClick={pick('he')}>
        עברית
      </button>
      <button type="button" className="btn small ghost" lang="en" aria-pressed={lang === 'en'} onClick={pick('en')}>
        English
      </button>
    </div>
  );
}
