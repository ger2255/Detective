import { useState } from 'react';
import { UserPlus, ArrowRight, ArrowLeft, Database, Globe2, ListOrdered, Network, ClipboardCheck, Briefcase, X } from 'lucide-react';
import { useGame } from '../game/GameContext';
import { Shell } from '../components/Shell';
import { sound } from '../audio/sound';

export function NewGame() {
  const { startNewGame, param, go } = useGame();
  const [name, setName] = useState('');
  return (
    <Shell title="חוקר חדש" kicker="רישום ללשכה">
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
            <b>איך הלשכה תקרא לכם?</b>
          </label>
          <input
            id="pname"
            className="input"
            value={name}
            maxLength={24}
            autoFocus
            autoComplete="nickname"
            placeholder="שם הבלש"
            onChange={(e) => setName(e.target.value)}
          />
          <p className="small muted" style={{ margin: 0 }}>
            השם נשמר רק בדפדפן הזה.
          </p>
          <button className="btn primary" type="submit">
            <UserPlus size={18} /> תחילת הקריירה
          </button>
        </form>
      </div>
    </Shell>
  );
}

const STEPS = [
  {
    icon: Briefcase,
    title: 'ברוכים הבאים ללשכה',
    body: 'אתם חוקרים חדשים בלשכה הבינלאומית לחקירות דיגיטליות. כל משימה היא תיק עם סיפור, ראיות וסדרת משימות חקירה.',
  },
  {
    icon: Database,
    title: 'בחינת הראיות',
    body: 'פתחו ראיות במרכז הראיות. הגדילו תצלומים כדי להפעיל את הסורק ולגלות פרטים נסתרים. קראו מסמכים, בדקו מטא-דאטה וסמנו פריטים חשובים כרלוונטיים ★.',
  },
  {
    icon: Globe2,
    title: 'שימוש במפת העולם',
    body: 'זהו מדינות ונעצו סיכות במפה האינטראקטיבית. גררו כדי להזיז את המפה, וגללו, צבטו או השתמשו בכפתורי + / − כדי לשנות את הגודל. בזמן משימות זיהוי השמות מוסתרים.',
  },
  {
    icon: ListOrdered,
    title: 'שחזור וחיבור',
    body: 'סדרו אירועים על ציר הזמן. בלוח ההיסק, הקישו על כרטיס אחד ואז על כרטיס אחר כדי למתוח חוט בין רמזים קשורים. פסלו תאוריות שהראיות סותרות.',
  },
  {
    icon: ClipboardCheck,
    title: 'הגשת הדוח',
    body: 'ציינו את הראיות התומכות ובחרו מסקנה. הניקוד נקבע לפי נכונות, ראיות, היסק, זמן ורמזים. השיגו ארד, כסף או זהב, ושחקו שוב כדי להשתפר.',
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
            אימון {i + 1} / {STEPS.length}
          </span>
          <span className="spacer" />
          <button className="btn ghost small" onClick={onDone}>
            <X size={16} /> דילוג על המדריך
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
            <ArrowRight size={16} /> הקודם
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
                <Network size={16} /> מתחילים לחקור
              </>
            ) : (
              <>
                הבא <ArrowLeft size={16} />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
