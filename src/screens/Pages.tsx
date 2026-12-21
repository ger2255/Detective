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
import { CONTINENT_LABEL } from '../i18n';

export function Achievements() {
  const { save } = useGame();
  const n = ACHIEVEMENTS.filter((a) => save.achievements[a.id]).length;
  return (
    <Shell title="הישגים" kicker={`${n} מתוך ${ACHIEVEMENTS.length} הושגו`}>
      <div style={{ marginBottom: 16 }}>
        <Progress value={(n / ACHIEVEMENTS.length) * 100} label="הישגים שהושגו" />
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
                {at && <div className="small dim">הושג ב-{new Date(at).toLocaleDateString('he-IL')}</div>}
              </div>
            </div>
          );
        })}
      </div>
      <h2 style={{ marginTop: 28 }}>דרגות בלש</h2>
      <div className="grid cols-3">
        {[
          ['bronze', 'בלש ארד', 'פתרו תיק כלשהו.'],
          ['silver', 'בלש כסף', 'השיגו כסף או זהב בשלושה תיקים.'],
          ['gold', 'בלש זהב', 'השיגו זהב בכל חמשת התיקים.'],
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
      title: 'פתיחת חקירה',
      items: [
        'בחרו "משחק חדש", הזינו את שמכם ועברו את המדריך הקצר.',
        'פתחו את "בחירת משימה" ובחרו תיק. קראו את התדריך ואת היעדים, ואז לחצו על "תחילת החקירה".',
        'ההתקדמות נשמרת אוטומטית. השתמשו ב"המשך חקירה" כדי לחזור למקום שבו עצרתם.',
      ],
    },
    {
      icon: Database,
      title: 'בחינת ראיות',
      items: [
        'מרכז הראיות מציג את כל הפריטים: תצלומים, מסמכים, מיילים, מטא-דאטה, קואורדינטות ויומנים.',
        'תצלומים נפתחים בבוחן התמונות: גררו כדי להזיז, גללו או צבטו כדי להגדיל. אחרי ההגדלה הסורק מופעל: רחפו מעל פרטים או הקישו עליהם כדי לגלות רמזים.',
        'סמנו פריטים חשובים כרלוונטיים ★. הם ייבחרו מראש בדוח הסופי שלכם.',
        'השתמשו ב"השוואה עם…" כדי להציג שני פריטים זה לצד זה ולאתר סתירות.',
      ],
    },
    {
      icon: Globe2,
      title: 'שימוש במפת העולם',
      items: [
        'גררו כדי להזיז את המפה. הגדילו והקטינו בגלגלת העכבר, בתנועת צביטה או בכפתורי + / −. כפתור הכוונת מאפס את התצוגה.',
        'משימות מדינה: הקישו על מדינה כדי לבחור בה. בזמן משימות זיהוי השמות מוסתרים.',
        'משימות סיכה: הקישו על המפה כדי לנעוץ סיכה. הקואורדינטות של הסיכה (ובמחשב גם של הסמן) מוצגות בתחתית.',
      ],
    },
    {
      icon: ScanSearch,
      title: 'ניתוח מטא-דאטה',
      items: [
        'שדות EXIF מתעדים איך ומתי צולמה תמונה. בדרך כלל DateTimeOriginal ו-DateTimeDigitized זהים. ModifyDate ו-Software חושפים עריכה.',
        'כותרות מייל: השוו את Reply-To, את הפרשי השעות בשדה Date, את X-Mailer ואת שרתי הממסר בשדה Received להודעות שידוע שהן אמיתיות. בדקו את יומני האימות (SPF/DKIM).',
        'תמיד המירו אזורי זמן לפני השוואת חותמות זמן, וזכרו את שעון הקיץ.',
      ],
    },
    {
      icon: Network,
      title: 'חיבור רמזים',
      items: [
        'ציר הזמן: גררו את הידיות, השתמשו בחצים, או הקישו על אירוע ואז על המיקום החדש שלו.',
        'לוח ההיסק: הקישו על כרטיס ואז על כרטיס אחר כדי למתוח ביניהם חוט. הקישו שוב על אותו זוג (או על ✕ ברשימה) כדי להסיר אותו.',
        'פסילת תאוריות: מחקו כל תאוריה שהראיות סותרות, כך שתישאר רק התאוריה הנתמכת ביותר.',
      ],
    },
    {
      icon: ClipboardCheck,
      title: 'הגשת מסקנות',
      items: [
        'פתחו את מודול "דוח סופי". ציינו את הראיות שתומכות במסקנה שלכם ובחרו את ההסבר שאתם מאמינים בו.',
        'אפשר להגיש גם כשנותרו משימות פתוחות, אבל הן מקבלות 0. הדוח סופי; שחקו שוב בתיק כדי לשפר את השיא שלכם.',
      ],
    },
  ];
  return (
    <Shell title="הוראות המשחק" kicker="מדריך שטח">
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
            <Trophy size={18} /> איך עובד הניקוד
          </h3>
          <ul>
            <li>זיהוי נכון: {BASE_POINTS.identification} נק׳ (חלק מהמשימות מרובות החלקים שוות יותר).</li>
            <li>זיהוי גאוגרפי נכון: {BASE_POINTS.geo} נק׳.</li>
            <li>ניתוח ראיות נכון: {BASE_POINTS.evidence} נק׳.</li>
            <li>שחזור נכון של ציר הזמן: {BASE_POINTS.timeline} נק׳. היסק: {BASE_POINTS.reasoning} נק׳.</li>
            <li>מסקנה סופית נכונה: {BASE_POINTS.conclusion} נק׳, ועוד עד {EVIDENCE_REPORT_POINTS} נק׳ על בחירה טובה של ראיות.</li>
            <li>
              קנסות: −{WRONG_PENALTY} על כל ניסיון שגוי, −{HINT_PENALTY} על כל רמז; אחרי {REPEAT_FAIL_THRESHOLD} ניסיונות שגויים ערך המשימה יורד בחצי. תשובה שנחשפה מקבלת 0.
            </li>
            <li>בונוס זמן: עד {TIME_BONUS_MAX} נק׳ על סיום בתוך זמן היעד (רק עם מסקנה נכונה).</li>
            <li>ציונים: זהב ≥ 90%, כסף ≥ 70%, ארד ≥ 50% מהמקסימום.</li>
          </ul>
        </section>
        <section className="panel">
          <h3>
            <Keyboard size={18} /> שליטה במחשב ובנייד
          </h3>
          <ul>
            <li>קיצורים בעמדת החקירה: 1–7 מעבר בין מודולים · E ראיות · M מפה · R דוח · Esc סוגר חלונות.</li>
            <li>ציר הזמן: עברו לאירוע והקישו Alt + ↑ / ↓ כדי להזיז אותו.</li>
            <li>
              <Smartphone size={14} /> בטלפון, השתמשו בסרגל התחתון כדי לעבור בין מודולים. כל הפקדים עובדים במגע.
            </li>
            <li>התקינו את המשחק מתפריט הדפדפן ("התקנת אפליקציה" / "הוספה למסך הבית") כדי לשחק גם בלי חיבור לאינטרנט.</li>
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
    <Shell title="הגדרות" kicker="העדפות">
      <div className="grid cols-2" style={{ alignItems: 'start' }}>
        <section className="panel">
          <div className="panel-title">
            <Volume2 size={16} /> צליל
          </div>
          <div className="switch">
            <span className="row">
              <Volume2 size={18} /> צליל (ראשי)
            </span>
            <Toggle checked={s.sound} onChange={(v) => updateSettings({ sound: v })} label="צליל" />
          </div>
          <div className="switch">
            <span className="row">
              <Bell size={18} /> צלילי ממשק וגילוי
            </span>
            <Toggle checked={s.sfx} onChange={(v) => updateSettings({ sfx: v })} label="אפקטים קוליים" />
          </div>
          <div className="switch" style={{ borderBottom: 0 }}>
            <span className="row">
              <Music size={18} /> מוזיקת רקע לחקירה
            </span>
            <Toggle checked={s.music} onChange={(v) => updateSettings({ music: v })} label="מוזיקה" />
          </div>
        </section>
        <section className="panel">
          <div className="panel-title">
            <Sparkles size={16} /> תצוגה
          </div>
          <div className="switch">
            <span className="row">
              <Sparkles size={18} /> הפחתת תנועה
            </span>
            <Toggle checked={s.reducedMotion} onChange={(v) => updateSettings({ reducedMotion: v })} label="הפחתת תנועה" />
          </div>
          <div className="switch" style={{ borderBottom: 0 }}>
            <span className="row">
              <Type size={18} /> טקסט גדול
            </span>
            <Toggle checked={s.textSize === 'large'} onChange={(v) => updateSettings({ textSize: v ? 'large' : 'normal' })} label="טקסט גדול" />
          </div>
        </section>
        {save.player && (
          <section className="panel">
            <div className="panel-title">
              <User size={16} /> שחקן
            </div>
            <form
              className="row"
              onSubmit={(e) => {
                e.preventDefault();
                renamePlayer(name);
                toast({ title: 'השם עודכן', tone: 'success' });
              }}
            >
              <input className="input" style={{ flex: 1, minWidth: 160 }} value={name} maxLength={24} onChange={(e) => setName(e.target.value)} aria-label="שם השחקן" />
              <button className="btn" type="submit">
                שמירת השם
              </button>
            </form>
          </section>
        )}
        <section className="panel">
          <div className="panel-title">
            <Trash2 size={16} /> משחק שמור
          </div>
          <p className="small muted">ההתקדמות נשמרת אוטומטית בדפדפן הזה (באחסון המקומי).</p>
          <div className="row">
            <button className="btn" onClick={exportSave}>
              <Download size={16} /> ייצוא השמירה
            </button>
            <button className="btn danger" onClick={() => setConfirm(true)}>
              <Trash2 size={16} /> איפוס המשחק
            </button>
          </div>
        </section>
      </div>
      {confirm && (
        <ConfirmDialog
          title="לאפס את המשחק?"
          message={<p>הפעולה מוחקת לצמיתות את פרופיל השחקן, את כל ההתקדמות בתיקים, את הניקוד, את ההישגים ואת ההגדרות השמורים בדפדפן הזה.</p>}
          confirmLabel="איפוס של הכול"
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
    <Shell title="סטטיסטיקת חקירות" kicker={rank.title}>
      <div className="grid cols-2" style={{ alignItems: 'start' }}>
        <section className="panel">
          <div className="panel-title">
            <BarChart3 size={16} /> סקירה
          </div>
          <div className="stat-grid">
            <div className="stat">
              <b>{totalScore(save)}</b>
              <span>ניקוד כולל</span>
            </div>
            <div className="stat">
              <b>{Object.keys(save.results).length}/5</b>
              <span>תיקים שנסגרו</span>
            </div>
            <div className="stat">
              <b>{acc ? Math.round((save.stats.correctAnswers / acc) * 100) : 0}%</b>
              <span>דיוק</span>
            </div>
            <div className="stat">
              <b>{save.stats.hintsUsed}</b>
              <span>רמזים שנוצלו</span>
            </div>
            <div className="stat">
              <b>{save.stats.evidenceOpened}</b>
              <span>ראיות שנבדקו</span>
            </div>
            <div className="stat">
              <b>{save.stats.hotspotsFound}</b>
              <span>פרטים שנמצאו</span>
            </div>
          </div>
          <div className="panel-title" style={{ marginTop: 18 }}>
            <Trophy size={16} /> שיאי התיקים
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
                    <span className="dim small">לא נסגר</span>
                  )}
                </span>
              </div>
            );
          })}
          <div className="panel-title" style={{ marginTop: 18 }}>
            <Globe2 size={16} /> סיור עולמי
          </div>
          {CONTINENTS.map((c) => {
            const e = save.explorer[c.id];
            return (
              <div className="score-line" key={c.id}>
                <span>{CONTINENT_LABEL[c.id]}</span>
                <b>{e ? `${e.best} / ${e.max}` : '—'}</b>
              </div>
            );
          })}
        </section>
        <section className="panel">
          <div className="panel-title">
            <Medal size={16} /> דירוג הלשכה
          </div>
          {board.map((p, i) => (
            <div className={`leader ${p.you ? 'you' : ''}`} key={p.name + i}>
              <span className="mono dim">#{i + 1}</span>
              <span style={{ overflowWrap: 'anywhere' }}>
                {p.name}
                {p.you && <span className="badge cyan" style={{ marginInlineStart: 6 }}>את/ה</span>}
              </span>
              <b className="mono">{p.score}</b>
            </div>
          ))}
          <p className="small dim" style={{ marginTop: 12, marginBottom: 0 }}>
            הדירוג מבוסס על השיא שלכם בכל תיק ועל התוצאות הטובות ביותר שלכם בסיור העולמי. שאר הסוכנים בדיוניים.
          </p>
        </section>
      </div>
    </Shell>
  );
}
