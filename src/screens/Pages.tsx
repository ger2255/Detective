import { useState } from 'react';
import {
  Play,
  Database,
  Globe2,
  ScanSearch,
  Network,
  ClipboardCheck,
  Trophy,
  Keyboard,
  Smartphone,
  Volume2,
  Music,
  Bell,
  Type,
  Sparkles,
  User,
  Trash2,
  Download,
  BarChart3,
  Medal,
} from 'lucide-react';
import { useGame } from '../game/GameContext';
import { Shell } from '../components/Shell';
import { AchIcon, ConfirmDialog, GradeBadge, Progress, Toggle } from '../components/ui';
import { ACHIEVEMENTS } from '../scoring/achievements';
import { BASE_POINTS, HINT_PENALTY, WRONG_PENALTY, REPEAT_FAIL_THRESHOLD, TIME_BONUS_MAX, EVIDENCE_REPORT_POINTS } from '../scoring/score';
import { leaderboard, rankFor, totalScore } from '../scoring/rank';
import { SCENARIOS } from '../scenarios';
import { formatDuration } from '../utils/geo-math';
import { CONTINENTS } from '../scenarios/explorer/geo-data';

export function Achievements() {
  const { save } = useGame();
  const n = ACHIEVEMENTS.filter((a) => save.achievements[a.id]).length;
  return (
    <Shell title="Achievements" kicker={`${n} of ${ACHIEVEMENTS.length} unlocked`}>
      <div style={{ marginBottom: 16 }}>
        <Progress value={(n / ACHIEVEMENTS.length) * 100} label="Achievements unlocked" />
      </div>
      <div className="grid cols-2">
        {ACHIEVEMENTS.map((a) => {
          const at = save.achievements[a.id];
          return (
            <div className={`ach ${at ? 'unlocked' : ''}`} key={a.id}>
              <span className="ach-icon">
                <AchIcon name={a.icon} />
              </span>
              <div style={{ minWidth: 0 }}>
                <b>{a.title}</b>
                <div className="small muted">{a.description}</div>
                {at && <div className="small dim">Unlocked {new Date(at).toLocaleDateString()}</div>}
              </div>
            </div>
          );
        })}
      </div>
      <h2 style={{ marginTop: 28 }}>Detective levels</h2>
      <div className="grid cols-3">
        {[
          ['bronze', 'Bronze Detective', 'Solve any case.'],
          ['silver', 'Silver Detective', 'Earn Silver or Gold on three cases.'],
          ['gold', 'Gold Detective', 'Earn Gold on all five cases.'],
        ].map(([id, t, d]) => (
          <div className="ach" key={id}>
            <span className={`medal ${id}`} style={{ width: 52, height: 52, fontSize: '0.6rem' }}>
              <Medal size={22} />
            </span>
            <div>
              <b>{t}</b>
              <div className="small muted">{d}</div>
            </div>
          </div>
        ))}
      </div>
    </Shell>
  );
}

export function Instructions() {
  const sections = [
    {
      icon: Play,
      title: 'Starting an investigation',
      items: [
        'Choose START NEW GAME, enter your name and follow the short tutorial.',
        'Open SELECT MISSION and pick a case. Read the briefing and objectives, then press Begin investigation.',
        'Your progress saves automatically. Use CONTINUE INVESTIGATION to resume where you left off.',
      ],
    },
    {
      icon: Database,
      title: 'Examining evidence',
      items: [
        'The Evidence Center lists every item: photographs, documents, emails, metadata, coordinates and logs.',
        'Photographs open in the inspector: drag to pan, scroll or pinch to zoom. Once zoomed in, the scanner activates — hover or tap details to discover clues.',
        'Mark important items as relevant ★. They are pre-selected in your final report.',
        'Use “Compare with…” to view two items side by side and spot inconsistencies.',
      ],
    },
    {
      icon: Globe2,
      title: 'Using the world map',
      items: [
        'Drag to pan. Zoom with the mouse wheel, a pinch gesture or the + / − buttons. The crosshair button resets the view.',
        'Country tasks: tap a country to select it. Names are hidden during identification tasks.',
        'Pin tasks: tap the map to drop a pin. The coordinates of the pin (and of the cursor on desktop) are shown at the bottom.',
      ],
    },
    {
      icon: ScanSearch,
      title: 'Analysing metadata',
      items: [
        'EXIF fields record how and when a photo was made. DateTimeOriginal and DateTimeDigitized normally match. ModifyDate and Software reveal editing.',
        'Email headers: compare Reply-To, Date offsets, X-Mailer and Received relays with known-good messages. Check authentication (SPF/DKIM) logs.',
        'Always convert time zones before comparing timestamps — and remember daylight saving time.',
      ],
    },
    {
      icon: Network,
      title: 'Connecting clues',
      items: [
        'Timeline: drag the handles, use the arrows, or tap an event and then its new position.',
        'Deduction Board: tap a card, then another, to pin a string between them. Tap the same pair again (or use ✕ on the list) to remove it.',
        'Theory elimination: strike out every theory the evidence contradicts so only the best-supported one remains.',
      ],
    },
    {
      icon: ClipboardCheck,
      title: 'Submitting conclusions',
      items: [
        'Open the Final Report module. Cite the evidence that supports your conclusion and choose the explanation you believe.',
        'You can submit with tasks unresolved, but they score 0. The report is final — replay the case to improve your best score.',
      ],
    },
  ];
  return (
    <Shell title="Game instructions" kicker="Field manual">
      <div className="grid cols-2 howto">
        {sections.map((s) => {
          const I = s.icon;
          return (
            <section className="panel" key={s.title}>
              <h3>
                <I size={18} /> {s.title}
              </h3>
              <ul>
                {s.items.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
            </section>
          );
        })}
        <section className="panel">
          <h3>
            <Trophy size={18} /> How scoring works
          </h3>
          <ul>
            <li>Correct identification: {BASE_POINTS.identification} pts (some multi-part tasks are worth more).</li>
            <li>Correct geographical identification: {BASE_POINTS.geo} pts.</li>
            <li>Correct evidence analysis: {BASE_POINTS.evidence} pts.</li>
            <li>Correct timeline reconstruction: {BASE_POINTS.timeline} pts. Deduction/reasoning: {BASE_POINTS.reasoning} pts.</li>
            <li>Correct final conclusion: {BASE_POINTS.conclusion} pts, plus up to {EVIDENCE_REPORT_POINTS} pts for well-chosen evidence.</li>
            <li>
              Penalties: −{WRONG_PENALTY} per wrong attempt, −{HINT_PENALTY} per hint; after {REPEAT_FAIL_THRESHOLD} wrong attempts a task’s value is halved. Revealed answers score 0.
            </li>
            <li>Time bonus: up to {TIME_BONUS_MAX} pts for finishing within the par time (correct conclusion only).</li>
            <li>Grades: Gold ≥ 90%, Silver ≥ 70%, Bronze ≥ 50% of the maximum.</li>
          </ul>
        </section>
        <section className="panel">
          <h3>
            <Keyboard size={18} /> Desktop & mobile controls
          </h3>
          <ul>
            <li>Workstation shortcuts: 1–7 switch modules · E Evidence · M Map · R Report · Esc closes windows.</li>
            <li>Timeline: focus an event and press Alt + ↑ / ↓ to move it.</li>
            <li>
              <Smartphone size={14} /> On phones, use the bottom bar to switch modules. Every control works by touch.
            </li>
            <li>Install the game from your browser menu (“Install app” / “Add to Home Screen”) to play offline.</li>
          </ul>
        </section>
      </div>
    </Shell>
  );
}

export function SettingsScreen() {
  const { save, updateSettings, renamePlayer, resetGame, toast } = useGame();
  const [name, setName] = useState(save.player?.name ?? '');
  const [confirm, setConfirm] = useState(false);
  const s = save.settings;
  const exportSave = () => {
    const blob = new Blob([JSON.stringify(save, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'digital-detective-save.json';
    a.click();
    URL.revokeObjectURL(a.href);
  };
  return (
    <Shell title="Settings" kicker="Preferences">
      <div className="grid cols-2" style={{ alignItems: 'start' }}>
        <section className="panel">
          <div className="panel-title">
            <Volume2 size={16} /> Sound
          </div>
          <div className="switch">
            <span className="row">
              <Volume2 size={18} /> Sound (master)
            </span>
            <Toggle checked={s.sound} onChange={(v) => updateSettings({ sound: v })} label="Sound" />
          </div>
          <div className="switch">
            <span className="row">
              <Bell size={18} /> Interface & discovery sounds
            </span>
            <Toggle checked={s.sfx} onChange={(v) => updateSettings({ sfx: v })} label="Sound effects" />
          </div>
          <div className="switch" style={{ borderBottom: 0 }}>
            <span className="row">
              <Music size={18} /> Background investigation music
            </span>
            <Toggle checked={s.music} onChange={(v) => updateSettings({ music: v })} label="Music" />
          </div>
        </section>
        <section className="panel">
          <div className="panel-title">
            <Sparkles size={16} /> Display
          </div>
          <div className="switch">
            <span className="row">
              <Sparkles size={18} /> Reduce motion
            </span>
            <Toggle checked={s.reducedMotion} onChange={(v) => updateSettings({ reducedMotion: v })} label="Reduce motion" />
          </div>
          <div className="switch" style={{ borderBottom: 0 }}>
            <span className="row">
              <Type size={18} /> Large text
            </span>
            <Toggle checked={s.textSize === 'large'} onChange={(v) => updateSettings({ textSize: v ? 'large' : 'normal' })} label="Large text" />
          </div>
        </section>
        {save.player && (
          <section className="panel">
            <div className="panel-title">
              <User size={16} /> Player
            </div>
            <form
              className="row"
              onSubmit={(e) => {
                e.preventDefault();
                renamePlayer(name);
                toast({ title: 'Name updated', tone: 'success' });
              }}
            >
              <input className="input" style={{ flex: 1, minWidth: 160 }} value={name} maxLength={24} onChange={(e) => setName(e.target.value)} aria-label="Player name" />
              <button className="btn" type="submit">
                Save name
              </button>
            </form>
          </section>
        )}
        <section className="panel">
          <div className="panel-title">
            <Trash2 size={16} /> Saved game
          </div>
          <p className="small muted">Progress is saved automatically in this browser (local storage).</p>
          <div className="row">
            <button className="btn" onClick={exportSave}>
              <Download size={16} /> Export save
            </button>
            <button className="btn danger" onClick={() => setConfirm(true)}>
              <Trash2 size={16} /> Reset game
            </button>
          </div>
        </section>
      </div>
      {confirm && (
        <ConfirmDialog
          title="Reset the game?"
          message={<p>This permanently deletes your player profile, all case progress, scores, achievements and settings stored in this browser.</p>}
          confirmLabel="Reset everything"
          danger
          onCancel={() => setConfirm(false)}
          onConfirm={() => {
            setConfirm(false);
            resetGame();
          }}
        />
      )}
    </Shell>
  );
}

export function Stats() {
  const { save } = useGame();
  const board = leaderboard(save);
  const rank = rankFor(save);
  const acc = save.stats.correctAnswers + save.stats.wrongAnswers;
  return (
    <Shell title="Investigation statistics" kicker={rank.title}>
      <div className="grid cols-2" style={{ alignItems: 'start' }}>
        <section className="panel">
          <div className="panel-title">
            <BarChart3 size={16} /> Overview
          </div>
          <div className="stat-grid">
            <div className="stat">
              <b>{totalScore(save)}</b>
              <span>Total score</span>
            </div>
            <div className="stat">
              <b>{Object.keys(save.results).length}/5</b>
              <span>Cases closed</span>
            </div>
            <div className="stat">
              <b>{acc ? Math.round((save.stats.correctAnswers / acc) * 100) : 0}%</b>
              <span>Accuracy</span>
            </div>
            <div className="stat">
              <b>{save.stats.hintsUsed}</b>
              <span>Hints used</span>
            </div>
            <div className="stat">
              <b>{save.stats.evidenceOpened}</b>
              <span>Evidence examined</span>
            </div>
            <div className="stat">
              <b>{save.stats.hotspotsFound}</b>
              <span>Details found</span>
            </div>
          </div>
          <div className="panel-title" style={{ marginTop: 18 }}>
            <Trophy size={16} /> Case records
          </div>
          {SCENARIOS.map((s) => {
            const r = save.results[s.id];
            return (
              <div className="score-line" key={s.id}>
                <span>
                  {s.caseNumber} · {s.title}
                </span>
                <span className="row" style={{ gap: 6 }}>
                  {r ? (
                    <>
                      <b>{r.bestScore}</b>
                      <GradeBadge grade={r.bestGrade} />
                      <span className="small dim mono">{formatDuration(r.bestTimeMs)}</span>
                    </>
                  ) : (
                    <span className="dim small">Not closed</span>
                  )}
                </span>
              </div>
            );
          })}
          <div className="panel-title" style={{ marginTop: 18 }}>
            <Globe2 size={16} /> World Explorer
          </div>
          {CONTINENTS.map((c) => {
            const e = save.explorer[c.id];
            return (
              <div className="score-line" key={c.id}>
                <span>{c.id}</span>
                <b>{e ? `${e.best} / ${e.max}` : '—'}</b>
              </div>
            );
          })}
        </section>
        <section className="panel">
          <div className="panel-title">
            <Medal size={16} /> Bureau ranking
          </div>
          {board.map((p, i) => (
            <div className={`leader ${p.you ? 'you' : ''}`} key={p.name + i}>
              <span className="mono dim">#{i + 1}</span>
              <span style={{ overflowWrap: 'anywhere' }}>
                {p.name}
                {p.you && <span className="badge cyan" style={{ marginLeft: 6 }}>You</span>}
              </span>
              <b className="mono">{p.score}</b>
            </div>
          ))}
          <p className="small dim" style={{ marginTop: 12, marginBottom: 0 }}>
            Ranking uses your best score on each case plus your best World Explorer results. Fellow agents are fictional.
          </p>
        </section>
      </div>
    </Shell>
  );
}
