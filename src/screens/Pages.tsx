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
import { AchIcon, ConfirmDialog, GradeBadge, LanguageToggle, Progress, Toggle } from '../components/ui';
import { ACHIEVEMENTS } from '../scoring/achievements';
import { BASE_POINTS, HINT_PENALTY, WRONG_PENALTY, REPEAT_FAIL_THRESHOLD, TIME_BONUS_MAX, EVIDENCE_REPORT_POINTS } from '../scoring/score';
import { leaderboard, rankFor, totalScore } from '../scoring/rank';
import { scenarios } from '../scenarios';
import { formatDuration } from '../utils/geo-math';
import { continents } from '../scenarios/explorer/geo-data';
import { L, CONTINENT_LABEL } from '../i18n';

export function Achievements() {
  const { save } = useGame();
  const n = ACHIEVEMENTS().filter((a) => save.achievements[a.id]).length;
  return (
    <Shell title={L("הישגים", "Achievements")} kicker={L(`${n} מתוך ${ACHIEVEMENTS().length} הושגו`, `${n} of ${ACHIEVEMENTS().length} unlocked`)}>
      <div style={{ marginBottom: 16 }}>
        <Progress value={(n / ACHIEVEMENTS().length) * 100} label={L("הישגים שהושגו", "Achievements unlocked")} />
      </div>
      <div className="grid cols-2">
        {ACHIEVEMENTS().map((a) => {
          const at = save.achievements[a.id];
          return (
            <div className={`ach ${at ? 'unlocked' : ''}`} key={a.id}>
              <span className="ach-icon">
                <AchIcon name={a.icon} />
              </span>
              <div style={{ minWidth: 0 }}>
                <b>{a.title}</b>
                <div className="small muted">{a.description}</div>
                {L(<>{at && <div className="small dim">הושג ב-{new Date(at).toLocaleDateString('he-IL')}</div>}</>, <>{at && <div className="small dim">Unlocked {new Date(at).toLocaleDateString()}</div>}</>)}
              </div>
            </div>
          );
        })}
      </div>
      <h2 style={{ marginTop: 28 }}>{L('דרגות בלש', 'Detective levels')}</h2>
      <div className="grid cols-3">
        {[
          ['bronze', L('בלש ארד', 'Bronze Detective'), L('פתרו תיק כלשהו.', 'Solve any case.')],
          ['silver', L('בלש כסף', 'Silver Detective'), L('השיגו כסף או זהב בשלושה תיקים.', 'Earn Silver or Gold on three cases.')],
          ['gold', L('בלש זהב', 'Gold Detective'), L('השיגו זהב בכל חמשת התיקים.', 'Earn Gold on all five cases.')],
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
      title: L('פתיחת חקירה', 'Starting an investigation'),
      items: [
        L('בחרו "משחק חדש", הזינו את שמכם ועברו את המדריך הקצר.', 'Choose START NEW GAME, enter your name and follow the short tutorial.'),
        L('פתחו את "בחירת משימה" ובחרו תיק. קראו את התדריך ואת היעדים, ואז לחצו על "תחילת החקירה".', 'Open SELECT MISSION and pick a case. Read the briefing and objectives, then press Begin investigation.'),
        L('ההתקדמות נשמרת אוטומטית. השתמשו ב"המשך חקירה" כדי לחזור למקום שבו עצרתם.', 'Your progress saves automatically. Use CONTINUE INVESTIGATION to resume where you left off.'),
      ],
    },
    {
      icon: Database,
      title: L('בחינת ראיות', 'Examining evidence'),
      items: [
        L('מרכז הראיות מציג את כל הפריטים: תצלומים, מסמכים, מיילים, מטא-דאטה, קואורדינטות ויומנים.', 'The Evidence Center lists every item: photographs, documents, emails, metadata, coordinates and logs.'),
        L('תצלומים נפתחים בבוחן התמונות: גררו כדי להזיז, גללו או צבטו כדי להגדיל. אחרי ההגדלה הסורק מופעל: רחפו מעל פרטים או הקישו עליהם כדי לגלות רמזים.', 'Photographs open in the inspector: drag to pan, scroll or pinch to zoom. Once zoomed in, the scanner activates — hover or tap details to discover clues.'),
        L('סמנו פריטים חשובים כרלוונטיים ★. הם ייבחרו מראש בדוח הסופי שלכם.', 'Mark important items as relevant ★. They are pre-selected in your final report.'),
        L('השתמשו ב"השוואה עם…" כדי להציג שני פריטים זה לצד זה ולאתר סתירות.', 'Use “Compare with…” to view two items side by side and spot inconsistencies.'),
      ],
    },
    {
      icon: Globe2,
      title: L('שימוש במפת העולם', 'Using the world map'),
      items: [
        L('גררו כדי להזיז את המפה. הגדילו והקטינו בגלגלת העכבר, בתנועת צביטה או בכפתורי + / −. כפתור הכוונת מאפס את התצוגה.', 'Drag to pan. Zoom with the mouse wheel, a pinch gesture or the + / − buttons. The crosshair button resets the view.'),
        L('משימות מדינה: הקישו על מדינה כדי לבחור בה. בזמן משימות זיהוי השמות מוסתרים.', 'Country tasks: tap a country to select it. Names are hidden during identification tasks.'),
        L('משימות סיכה: הקישו על המפה כדי לנעוץ סיכה. הקואורדינטות של הסיכה (ובמחשב גם של הסמן) מוצגות בתחתית.', 'Pin tasks: tap the map to drop a pin. The coordinates of the pin (and of the cursor on desktop) are shown at the bottom.'),
      ],
    },
    {
      icon: ScanSearch,
      title: L('ניתוח מטא-דאטה', 'Analysing metadata'),
      items: [
        L('שדות EXIF מתעדים איך ומתי צולמה תמונה. בדרך כלל DateTimeOriginal ו-DateTimeDigitized זהים. ModifyDate ו-Software חושפים עריכה.', 'EXIF fields record how and when a photo was made. DateTimeOriginal and DateTimeDigitized normally match. ModifyDate and Software reveal editing.'),
        L('כותרות מייל: השוו את Reply-To, את הפרשי השעות בשדה Date, את X-Mailer ואת שרתי הממסר בשדה Received להודעות שידוע שהן אמיתיות. בדקו את יומני האימות (SPF/DKIM).', 'Email headers: compare Reply-To, Date offsets, X-Mailer and Received relays with known-good messages. Check authentication (SPF/DKIM) logs.'),
        L('תמיד המירו אזורי זמן לפני השוואת חותמות זמן, וזכרו את שעון הקיץ.', 'Always convert time zones before comparing timestamps — and remember daylight saving time.'),
      ],
    },
    {
      icon: Network,
      title: L('חיבור רמזים', 'Connecting clues'),
      items: [
        L('ציר הזמן: גררו את הידיות, השתמשו בחצים, או הקישו על אירוע ואז על המיקום החדש שלו.', 'Timeline: drag the handles, use the arrows, or tap an event and then its new position.'),
        L('לוח ההיסק: הקישו על כרטיס ואז על כרטיס אחר כדי למתוח ביניהם חוט. הקישו שוב על אותו זוג (או על ✕ ברשימה) כדי להסיר אותו.', 'Deduction Board: tap a card, then another, to pin a string between them. Tap the same pair again (or use ✕ on the list) to remove it.'),
        L('פסילת תאוריות: מחקו כל תאוריה שהראיות סותרות, כך שתישאר רק התאוריה הנתמכת ביותר.', 'Theory elimination: strike out every theory the evidence contradicts so only the best-supported one remains.'),
      ],
    },
    {
      icon: ClipboardCheck,
      title: L('הגשת מסקנות', 'Submitting conclusions'),
      items: [
        L('פתחו את מודול "דוח סופי". ציינו את הראיות שתומכות במסקנה שלכם ובחרו את ההסבר שאתם מאמינים בו.', 'Open the Final Report module. Cite the evidence that supports your conclusion and choose the explanation you believe.'),
        L('אפשר להגיש גם כשנותרו משימות פתוחות, אבל הן מקבלות 0. הדוח סופי; שחקו שוב בתיק כדי לשפר את השיא שלכם.', 'You can submit with tasks unresolved, but they score 0. The report is final — replay the case to improve your best score.'),
      ],
    },
  ];
  return (
    <Shell title={L("הוראות המשחק", "Game instructions")} kicker={L("מדריך שטח", "Field manual")}>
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
            <Trophy size={18} /> {L('איך עובד הניקוד', 'How scoring works')}
          </h3>
          <ul>
            {L(<><li>זיהוי נכון: {BASE_POINTS.identification} נק׳ (חלק מהמשימות מרובות החלקים שוות יותר).</li></>, <><li>Correct identification: {BASE_POINTS.identification} pts (some multi-part tasks are worth more).</li></>)}
            {L(<><li>זיהוי גאוגרפי נכון: {BASE_POINTS.geo} נק׳.</li></>, <><li>Correct geographical identification: {BASE_POINTS.geo} pts.</li></>)}
            {L(<><li>ניתוח ראיות נכון: {BASE_POINTS.evidence} נק׳.</li></>, <><li>Correct evidence analysis: {BASE_POINTS.evidence} pts.</li></>)}
            {L(<><li>שחזור נכון של ציר הזמן: {BASE_POINTS.timeline} נק׳. היסק: {BASE_POINTS.reasoning} נק׳.</li></>, <><li>Correct timeline reconstruction: {BASE_POINTS.timeline} pts. Deduction/reasoning: {BASE_POINTS.reasoning} pts.</li></>)}
            {L(<><li>מסקנה סופית נכונה: {BASE_POINTS.conclusion} נק׳, ועוד עד {EVIDENCE_REPORT_POINTS} נק׳ על בחירה טובה של ראיות.</li></>, <><li>Correct final conclusion: {BASE_POINTS.conclusion} pts, plus up to {EVIDENCE_REPORT_POINTS} pts for well-chosen evidence.</li></>)}
            <li>
              {L(<>קנסות: −{WRONG_PENALTY} על כל ניסיון שגוי, −{HINT_PENALTY} על כל רמז; אחרי {REPEAT_FAIL_THRESHOLD} ניסיונות שגויים ערך המשימה יורד בחצי. תשובה שנחשפה מקבלת 0.</>, <>Penalties: −{WRONG_PENALTY} per wrong attempt, −{HINT_PENALTY} per hint; after {REPEAT_FAIL_THRESHOLD} wrong attempts a task’s value is halved. Revealed answers score 0.</>)}
            </li>
            {L(<><li>בונוס זמן: עד {TIME_BONUS_MAX} נק׳ על סיום בתוך זמן היעד (רק עם מסקנה נכונה).</li></>, <><li>Time bonus: up to {TIME_BONUS_MAX} pts for finishing within the par time (correct conclusion only).</li></>)}
            <li>{L('ציונים: זהב ≥ 90%, כסף ≥ 70%, ארד ≥ 50% מהמקסימום.', 'Grades: Gold ≥ 90%, Silver ≥ 70%, Bronze ≥ 50% of the maximum.')}</li>
          </ul>
        </section>
        <section className="panel">
          <h3>
            <Keyboard size={18} /> {L('שליטה במחשב ובנייד', 'Desktop & mobile controls')}
          </h3>
          <ul>
            <li>{L('קיצורים בעמדת החקירה: 1–7 מעבר בין מודולים · E ראיות · M מפה · R דוח · Esc סוגר חלונות.', 'Workstation shortcuts: 1–7 switch modules · E Evidence · M Map · R Report · Esc closes windows.')}</li>
            <li>{L('ציר הזמן: עברו לאירוע והקישו Alt + ↑ / ↓ כדי להזיז אותו.', 'Timeline: focus an event and press Alt + ↑ / ↓ to move it.')}</li>
            <li>
              <Smartphone size={14} /> {L('בטלפון, השתמשו בסרגל התחתון כדי לעבור בין מודולים. כל הפקדים עובדים במגע.', 'On phones, use the bottom bar to switch modules. Every control works by touch.')}
            </li>
            <li>{L('התקינו את המשחק מתפריט הדפדפן ("התקנת אפליקציה" / "הוספה למסך הבית") כדי לשחק גם בלי חיבור לאינטרנט.', 'Install the game from your browser menu (“Install app” / “Add to Home Screen”) to play offline.')}</li>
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
    <Shell title={L("הגדרות", "Settings")} kicker={L("העדפות", "Preferences")}>
      <div className="grid cols-2" style={{ alignItems: 'start' }}>
        <section className="panel">
          <div className="panel-title">
            <Volume2 size={16} /> {L('צליל', 'Sound')}
          </div>
          <div className="switch">
            <span className="row">
              <Volume2 size={18} /> {L('צליל (ראשי)', 'Sound (master)')}
            </span>
            <Toggle checked={s.sound} onChange={(v) => updateSettings({ sound: v })} label={L("צליל", "Sound")} />
          </div>
          <div className="switch">
            <span className="row">
              <Bell size={18} /> {L('צלילי ממשק וגילוי', 'Interface & discovery sounds')}
            </span>
            <Toggle checked={s.sfx} onChange={(v) => updateSettings({ sfx: v })} label={L("אפקטים קוליים", "Sound effects")} />
          </div>
          <div className="switch" style={{ borderBottom: 0 }}>
            <span className="row">
              <Music size={18} /> {L('מוזיקת רקע לחקירה', 'Background investigation music')}
            </span>
            <Toggle checked={s.music} onChange={(v) => updateSettings({ music: v })} label={L("מוזיקה", "Music")} />
          </div>
        </section>
        <section className="panel">
          <div className="panel-title">
            <Sparkles size={16} /> {L('תצוגה', 'Display')}
          </div>
          <div className="switch">
            <span className="row">
              <Sparkles size={18} /> {L('הפחתת תנועה', 'Reduce motion')}
            </span>
            <Toggle checked={s.reducedMotion} onChange={(v) => updateSettings({ reducedMotion: v })} label={L("הפחתת תנועה", "Reduce motion")} />
          </div>
          <div className="switch">
            <span className="row">
              <Type size={18} /> {L('טקסט גדול', 'Large text')}
            </span>
            <Toggle checked={s.textSize === 'large'} onChange={(v) => updateSettings({ textSize: v ? 'large' : 'normal' })} label={L("טקסט גדול", "Large text")} />
          </div>
          <div className="switch" style={{ borderBottom: 0 }}>
            <span className="row">{L('שפה / Language', 'Language / שפה')}</span>
            <LanguageToggle />
          </div>
        </section>
        {save.player && (
          <section className="panel">
            <div className="panel-title">
              <User size={16} /> {L('שחקן', 'Player')}
            </div>
            <form
              className="row"
              onSubmit={(e) => {
                e.preventDefault();
                renamePlayer(name);
                toast({ title: L('השם עודכן', 'Name updated'), tone: 'success' });
              }}
            >
              <input className="input" style={{ flex: 1, minWidth: 160 }} value={name} maxLength={24} onChange={(e) => setName(e.target.value)} aria-label={L("שם השחקן", "Player name")} />
              <button className="btn" type="submit">
                {L('שמירת השם', 'Save name')}
              </button>
            </form>
          </section>
        )}
        <section className="panel">
          <div className="panel-title">
            <Trash2 size={16} /> {L('משחק שמור', 'Saved game')}
          </div>
          <p className="small muted">{L('ההתקדמות נשמרת אוטומטית בדפדפן הזה (באחסון המקומי).', 'Progress is saved automatically in this browser (local storage).')}</p>
          <div className="row">
            <button className="btn" onClick={exportSave}>
              <Download size={16} /> {L('ייצוא השמירה', 'Export save')}
            </button>
            <button className="btn danger" onClick={() => setConfirm(true)}>
              <Trash2 size={16} /> {L('איפוס המשחק', 'Reset game')}
            </button>
          </div>
        </section>
      </div>
      {confirm && (
        <ConfirmDialog
          title={L("לאפס את המשחק?", "Reset the game?")}
          message={<p>{L('הפעולה מוחקת לצמיתות את פרופיל השחקן, את כל ההתקדמות בתיקים, את הניקוד, את ההישגים ואת ההגדרות השמורים בדפדפן הזה.', 'This permanently deletes your player profile, all case progress, scores, achievements and settings stored in this browser.')}</p>}
          confirmLabel={L("איפוס של הכול", "Reset everything")}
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
    <Shell title={L("סטטיסטיקת חקירות", "Investigation statistics")} kicker={rank.title}>
      <div className="grid cols-2" style={{ alignItems: 'start' }}>
        <section className="panel">
          <div className="panel-title">
            <BarChart3 size={16} /> {L('סקירה', 'Overview')}
          </div>
          <div className="stat-grid">
            <div className="stat">
              <b>{totalScore(save)}</b>
              <span>{L('ניקוד כולל', 'Total score')}</span>
            </div>
            <div className="stat">
              <b>{Object.keys(save.results).length}/5</b>
              <span>{L('תיקים שנסגרו', 'Cases closed')}</span>
            </div>
            <div className="stat">
              <b>{acc ? Math.round((save.stats.correctAnswers / acc) * 100) : 0}%</b>
              <span>{L('דיוק', 'Accuracy')}</span>
            </div>
            <div className="stat">
              <b>{save.stats.hintsUsed}</b>
              <span>{L('רמזים שנוצלו', 'Hints used')}</span>
            </div>
            <div className="stat">
              <b>{save.stats.evidenceOpened}</b>
              <span>{L('ראיות שנבדקו', 'Evidence examined')}</span>
            </div>
            <div className="stat">
              <b>{save.stats.hotspotsFound}</b>
              <span>{L('פרטים שנמצאו', 'Details found')}</span>
            </div>
          </div>
          <div className="panel-title" style={{ marginTop: 18 }}>
            <Trophy size={16} /> {L('שיאי התיקים', 'Case records')}
          </div>
          {scenarios().map((s) => {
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
                    <span className="dim small">{L('לא נסגר', 'Not closed')}</span>
                  )}
                </span>
              </div>
            );
          })}
          <div className="panel-title" style={{ marginTop: 18 }}>
            <Globe2 size={16} /> {L('סיור עולמי', 'World Explorer')}
          </div>
          {continents().map((c) => {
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
            <Medal size={16} /> {L('דירוג הלשכה', 'Bureau ranking')}
          </div>
          {board.map((p, i) => (
            <div className={`leader ${p.you ? 'you' : ''}`} key={p.name + i}>
              <span className="mono dim">#{i + 1}</span>
              <span style={{ overflowWrap: 'anywhere' }}>
                {p.name}
                {L(<>{p.you && <span className="badge cyan" style={{ marginInlineStart: 6 }}>את/ה</span>}</>, <>{p.you && <span className="badge cyan" style={{ marginLeft: 6 }}>You</span>}</>)}
              </span>
              <b className="mono">{p.score}</b>
            </div>
          ))}
          <p className="small dim" style={{ marginTop: 12, marginBottom: 0 }}>
            {L('הדירוג מבוסס על השיא שלכם בכל תיק ועל התוצאות הטובות ביותר שלכם בסיור העולמי. שאר הסוכנים בדיוניים.', 'Ranking uses your best score on each case plus your best World Explorer results. Fellow agents are fictional.')}
          </p>
        </section>
      </div>
    </Shell>
  );
}
