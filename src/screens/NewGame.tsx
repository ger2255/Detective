import { useState } from 'react';
import { UserPlus, ArrowRight, ArrowLeft, Database, Globe2, ListOrdered, Network, ClipboardCheck, Briefcase, X } from 'lucide-react';
import { useGame } from '../game/GameContext';
import { Shell } from '../components/Shell';
import { sound } from '../audio/sound';
import { L } from '../i18n';

export function NewGame() {
  const { startNewGame, param, go } = useGame();
  const [name, setName] = useState('');
  return (
    <Shell title={L("חוקר חדש", "New investigator")} kicker={L("רישום ללשכה", "Bureau registration")}>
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
            <b>{L('איך הלשכה תקרא לכם?', 'What should the bureau call you?')}</b>
          </label>
          <input
            id="pname"
            className="input"
            value={name}
            maxLength={24}
            autoFocus
            autoComplete="nickname"
            placeholder={L("שם הבלש", "Detective name")}
            onChange={(e) => setName(e.target.value)}
          />
          <p className="small muted" style={{ margin: 0 }}>
            {L('השם נשמר רק בדפדפן הזה.', 'Your name is stored only in this browser.')}
          </p>
          <button className="btn primary" type="submit">
            <UserPlus size={18} /> {L('תחילת הקריירה', 'Begin career')}
          </button>
        </form>
      </div>
    </Shell>
  );
}

const STEPS = () => ([
  {
    icon: Briefcase,
    title: L('ברוכים הבאים ללשכה', 'Welcome to the Bureau'),
    body: L('אתם חוקרים חדשים בלשכה הבינלאומית לחקירות דיגיטליות. כל משימה היא תיק עם סיפור, ראיות וסדרת משימות חקירה.', 'You are a new investigator at the International Bureau of Digital Investigation. Each mission is a case with a story, evidence and a set of investigation tasks.'),
  },
  {
    icon: Database,
    title: L('בחינת הראיות', 'Examine the evidence'),
    body: L('פתחו ראיות במרכז הראיות. הגדילו תצלומים כדי להפעיל את הסורק ולגלות פרטים נסתרים. קראו מסמכים, בדקו מטא-דאטה וסמנו פריטים חשובים כרלוונטיים ★.', 'Open evidence in the Evidence Center. Zoom into photographs to activate the scanner and discover hidden details. Read documents, inspect metadata and mark important items as relevant ★.'),
  },
  {
    icon: Globe2,
    title: L('שימוש במפת העולם', 'Use the world map'),
    body: L('זהו מדינות ונעצו סיכות במפה האינטראקטיבית. גררו כדי להזיז את המפה, וגללו, צבטו או השתמשו בכפתורי + / − כדי לשנות את הגודל. בזמן משימות זיהוי השמות מוסתרים.', 'Identify countries and drop pins on the interactive map. Drag to pan, and scroll, pinch or use the + / − buttons to zoom. Names are hidden during identification tasks.'),
  },
  {
    icon: ListOrdered,
    title: L('שחזור וחיבור', 'Reconstruct and connect'),
    body: L('סדרו אירועים על ציר הזמן. בלוח ההיסק, הקישו על כרטיס אחד ואז על כרטיס אחר כדי למתוח חוט בין רמזים קשורים. פסלו תאוריות שהראיות סותרות.', 'Put events in order on the Timeline. On the Deduction Board, tap one card and then another to pin a string between related clues. Eliminate theories the evidence contradicts.'),
  },
  {
    icon: ClipboardCheck,
    title: L('הגשת הדוח', 'Submit your report'),
    body: L('ציינו את הראיות התומכות ובחרו מסקנה. הניקוד נקבע לפי נכונות, ראיות, היסק, זמן ורמזים. השיגו ארד, כסף או זהב, ושחקו שוב כדי להשתפר.', 'Cite your supporting evidence and choose a conclusion. You are scored on correctness, evidence, reasoning, time and hints. Earn Bronze, Silver or Gold — and replay to improve.'),
  },
]);

export function Tutorial({ onDone }: { onDone: () => void }) {
  const [i, setI] = useState(0);
  const step = STEPS()[i];
  const Icon = step.icon;
  const last = i === STEPS().length - 1;
  return (
    <div className="tutorial" role="dialog" aria-modal="true" aria-labelledby="tut-title">
      <div className="panel tutorial-card rise" key={i}>
        <div className="row">
          <span className="kicker">
            {L(<>אימון {i + 1} / {STEPS().length}</>, <>Training {i + 1} / {STEPS().length}</>)}
          </span>
          <span className="spacer" />
          <button className="btn ghost small" onClick={onDone}>
            <X size={16} /> {L('דילוג על המדריך', 'Skip tutorial')}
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
            {STEPS().map((_, j) => (
              <span key={j} className={j === i ? 'on' : ''} />
            ))}
          </div>
          <span className="spacer" />
          <button className="btn" onClick={() => setI(i - 1)} disabled={i === 0}>
            {L(<><ArrowRight size={16} /> הקודם</>, <><ArrowLeft size={16} /> Back</>)}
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
                <Network size={16} /> {L('מתחילים לחקור', 'Start investigating')}
              </>
            ) : (
              <>
                {L(<>הבא <ArrowLeft size={16} /></>, <>Next <ArrowRight size={16} /></>)}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
