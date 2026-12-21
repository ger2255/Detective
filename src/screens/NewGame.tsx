import { useState } from 'react';
import { UserPlus, ArrowRight, ArrowLeft, Database, Globe2, ListOrdered, Network, ClipboardCheck, Briefcase, X } from 'lucide-react';
import { useGame } from '../game/GameContext';
import { Shell } from '../components/Shell';
import { sound } from '../audio/sound';

export function NewGame() {
  const { startNewGame, param, go } = useGame();
  const [name, setName] = useState('');
  return (
    <Shell title="New investigator" kicker="Bureau registration">
      <div className="panel" style={{ maxWidth: 560 }}>
        <form
          className="col"
          onSubmit={(e) => {
            e.preventDefault();
            sound.unlock();
            sound.play('complete');
            startNewGame(name);
            if (param === 'missions') go('missions');
          }}
        >
          <label htmlFor="pname">
            <b>What should the bureau call you?</b>
          </label>
          <input
            id="pname"
            className="input"
            value={name}
            maxLength={24}
            autoFocus
            autoComplete="nickname"
            placeholder="Detective name"
            onChange={(e) => setName(e.target.value)}
          />
          <p className="small muted" style={{ margin: 0 }}>
            Your name is stored only in this browser.
          </p>
          <button className="btn primary" type="submit">
            <UserPlus size={18} /> Begin career
          </button>
        </form>
      </div>
    </Shell>
  );
}

const STEPS = [
  {
    icon: Briefcase,
    title: 'Welcome to the Bureau',
    body: 'You are a new investigator at the International Bureau of Digital Investigation. Each mission is a case with a story, evidence and a set of investigation tasks.',
  },
  {
    icon: Database,
    title: 'Examine the evidence',
    body: 'Open evidence in the Evidence Center. Zoom into photographs to activate the scanner and discover hidden details. Read documents, inspect metadata and mark important items as relevant ★.',
  },
  {
    icon: Globe2,
    title: 'Use the world map',
    body: 'Identify countries and drop pins on the interactive map. Drag to pan, and scroll, pinch or use the + / − buttons to zoom. Names are hidden during identification tasks.',
  },
  {
    icon: ListOrdered,
    title: 'Reconstruct and connect',
    body: 'Put events in order on the Timeline. On the Deduction Board, tap one card and then another to pin a string between related clues. Eliminate theories the evidence contradicts.',
  },
  {
    icon: ClipboardCheck,
    title: 'Submit your report',
    body: 'Cite your supporting evidence and choose a conclusion. You are scored on correctness, evidence, reasoning, time and hints. Earn Bronze, Silver or Gold — and replay to improve.',
  },
];

export function Tutorial({ onDone }: { onDone: () => void }) {
  const [i, setI] = useState(0);
  const step = STEPS[i];
  const Icon = step.icon;
  const last = i === STEPS.length - 1;
  return (
    <div className="tutorial" role="dialog" aria-modal="true" aria-labelledby="tut-title">
      <div className="panel tutorial-card rise" key={i}>
        <div className="row">
          <span className="kicker">
            Training {i + 1} / {STEPS.length}
          </span>
          <span className="spacer" />
          <button className="btn ghost small" onClick={onDone}>
            <X size={16} /> Skip tutorial
          </button>
        </div>
        <div style={{ display: 'grid', placeItems: 'center', margin: '18px 0' }}>
          <div className="avatar" style={{ width: 72, height: 72 }}>
            <Icon size={36} />
          </div>
        </div>
        <h2 id="tut-title" style={{ textAlign: 'center' }}>
          {step.title}
        </h2>
        <p className="muted" style={{ textAlign: 'center' }}>
          {step.body}
        </p>
        <div className="row" style={{ marginTop: 18 }}>
          <div className="tut-dots" aria-hidden="true">
            {STEPS.map((_, j) => (
              <span key={j} className={j === i ? 'on' : ''} />
            ))}
          </div>
          <span className="spacer" />
          <button className="btn" onClick={() => setI(i - 1)} disabled={i === 0}>
            <ArrowLeft size={16} /> Back
          </button>
          <button
            className="btn primary"
            onClick={() => {
              sound.play('click');
              if (last) onDone();
              else setI(i + 1);
            }}
          >
            {last ? (
              <>
                <Network size={16} /> Start investigating
              </>
            ) : (
              <>
                Next <ArrowRight size={16} />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
