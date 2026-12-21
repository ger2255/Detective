import type { Continent, SaveData } from '../game/types';
import { SCENARIOS } from '../scenarios';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string; // lucide icon name, see components/Icon
  test: (s: SaveData) => boolean;
}

const results = (s: SaveData) => Object.values(s.results);
const ALL_CONTINENTS: Continent[] = ['Europe', 'Asia', 'Africa', 'North America', 'South America', 'Oceania'];

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'recruit', title: 'מגויס ללשכה', description: 'סיימו את מדריך האימון.', icon: 'graduation', test: (s) => s.tutorialDone },
  { id: 'first-case', title: 'התיק הראשון נסגר', description: 'השלימו חקירה כלשהי.', icon: 'folder-check', test: (s) => results(s).length >= 1 },
  { id: 'forensics', title: 'מומחה מטא-דאטה', description: 'השלימו את שני תיקי הזיהוי הפורנזי הדיגיטלי.', icon: 'scan', test: (s) => !!s.results['tokyo-photo'] && !!s.results['digital-identity'] },
  { id: 'all-cases', title: 'חוקר גלובלי', description: 'השלימו את כל חמש החקירות.', icon: 'globe', test: (s) => SCENARIOS.every((sc) => s.results[sc.id]) },
  { id: 'gold-any', title: 'תקן הזהב', description: 'השיגו ציון זהב בתיק כלשהו.', icon: 'medal', test: (s) => results(s).some((r) => r.bestGrade === 'gold') },
  { id: 'gold-all', title: 'אגדת הלשכה', description: 'השיגו ציון זהב בכל התיקים.', icon: 'crown', test: (s) => SCENARIOS.every((sc) => s.results[sc.id]?.bestGrade === 'gold') },
  { id: 'no-hints', title: 'היסק טהור', description: 'השלימו תיק בלי להשתמש ברמזים.', icon: 'brain', test: (s) => results(s).some((r) => r.last.hintsUsed === 0 && r.last.conclusionCorrect) },
  { id: 'flawless', title: 'ללא רבב', description: 'השלימו תיק בלי אף תשובה שגויה.', icon: 'shield-check', test: (s) => results(s).some((r) => r.last.wrongAnswers === 0) },
  { id: 'speed', title: 'תגובה מהירה', description: 'קבלו את בונוס הזמן המלא בתיק.', icon: 'timer', test: (s) => results(s).some((r) => r.last.timeBonus === r.last.timeBonusMax) },
  { id: 'eagle-eye', title: 'עין הנשר', description: 'גלו 15 פרטים בתצלומים בעזרת הבוחן.', icon: 'eye', test: (s) => s.stats.hotspotsFound >= 15 },
  { id: 'explorer', title: 'סייר שטח', description: 'השלימו משימת סיור עולמי.', icon: 'compass', test: (s) => Object.keys(s.explorer).length >= 1 },
  { id: 'cartographer', title: 'קרטוגרף', description: 'השלימו משימת סיור עולמי בכל שש היבשות.', icon: 'map', test: (s) => ALL_CONTINENTS.every((c) => s.explorer[c]) },
  { id: 'map-master', title: 'אלוף המפות', description: 'השיגו 100% במשימת סיור עולמי.', icon: 'target', test: (s) => Object.values(s.explorer).some((e) => e && e.best === e.max) },
  { id: 'replay', title: 'עיון בתיק סגור', description: 'שחקו מחדש חקירה שהושלמה.', icon: 'rotate', test: (s) => results(s).some((r) => r.completions >= 2) },
];

/** Ids of achievements newly earned by this save. */
export function newlyUnlocked(s: SaveData): string[] {
  return ACHIEVEMENTS.filter((a) => !s.achievements[a.id] && a.test(s)).map((a) => a.id);
}
