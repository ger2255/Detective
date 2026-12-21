import type { Continent, SaveData } from '../game/types';
import { scenarios } from '../scenarios';
import { L } from '../i18n';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string; // lucide icon name, see components/Icon
  test: (s: SaveData) => boolean;
}

const results = (s: SaveData) => Object.values(s.results);
const ALL_CONTINENTS: Continent[] = ['Europe', 'Asia', 'Africa', 'North America', 'South America', 'Oceania'];

export const ACHIEVEMENTS = (): Achievement[] => ([
  { id: 'recruit', title: L('מגויס ללשכה', 'Bureau Recruit'), description: L('סיימו את מדריך האימון.', 'Finish the training tutorial.'), icon: 'graduation', test: (s) => s.tutorialDone },
  { id: 'first-case', title: L('התיק הראשון נסגר', 'First Case Closed'), description: L('השלימו חקירה כלשהי.', 'Complete any investigation.'), icon: 'folder-check', test: (s) => results(s).length >= 1 },
  { id: 'forensics', title: L('מומחה מטא-דאטה', 'Metadata Specialist'), description: L('השלימו את שני תיקי הזיהוי הפורנזי הדיגיטלי.', 'Complete both digital forensics cases.'), icon: 'scan', test: (s) => !!s.results['tokyo-photo'] && !!s.results['digital-identity'] },
  { id: 'all-cases', title: L('חוקר גלובלי', 'Global Investigator'), description: L('השלימו את כל חמש החקירות.', 'Complete all five investigations.'), icon: 'globe', test: (s) => scenarios().every((sc) => s.results[sc.id]) },
  { id: 'gold-any', title: L('תקן הזהב', 'Gold Standard'), description: L('השיגו ציון זהב בתיק כלשהו.', 'Earn a Gold grade on any case.'), icon: 'medal', test: (s) => results(s).some((r) => r.bestGrade === 'gold') },
  { id: 'gold-all', title: L('אגדת הלשכה', 'Legend of the Bureau'), description: L('השיגו ציון זהב בכל התיקים.', 'Earn a Gold grade on every case.'), icon: 'crown', test: (s) => scenarios().every((sc) => s.results[sc.id]?.bestGrade === 'gold') },
  { id: 'no-hints', title: L('היסק טהור', 'Pure Deduction'), description: L('השלימו תיק בלי להשתמש ברמזים.', 'Complete a case without using any hints.'), icon: 'brain', test: (s) => results(s).some((r) => r.last.hintsUsed === 0 && r.last.conclusionCorrect) },
  { id: 'flawless', title: L('ללא רבב', 'Flawless'), description: L('השלימו תיק בלי אף תשובה שגויה.', 'Complete a case with no wrong answers.'), icon: 'shield-check', test: (s) => results(s).some((r) => r.last.wrongAnswers === 0) },
  { id: 'speed', title: L('תגובה מהירה', 'Rapid Response'), description: L('קבלו את בונוס הזמן המלא בתיק.', 'Earn the full time bonus on a case.'), icon: 'timer', test: (s) => results(s).some((r) => r.last.timeBonus === r.last.timeBonusMax) },
  { id: 'eagle-eye', title: L('עין הנשר', 'Eagle Eye'), description: L('גלו 15 פרטים בתצלומים בעזרת הבוחן.', 'Discover 15 photo details with the inspector.'), icon: 'eye', test: (s) => s.stats.hotspotsFound >= 15 },
  { id: 'explorer', title: L('סייר שטח', 'Field Explorer'), description: L('השלימו משימת סיור עולמי.', 'Complete a World Explorer mission.'), icon: 'compass', test: (s) => Object.keys(s.explorer).length >= 1 },
  { id: 'cartographer', title: L('קרטוגרף', 'Cartographer'), description: L('השלימו משימת סיור עולמי בכל שש היבשות.', 'Complete a World Explorer mission on all six continents.'), icon: 'map', test: (s) => ALL_CONTINENTS.every((c) => s.explorer[c]) },
  { id: 'map-master', title: L('אלוף המפות', 'Map Master'), description: L('השיגו 100% במשימת סיור עולמי.', 'Score 100% on a World Explorer mission.'), icon: 'target', test: (s) => Object.values(s.explorer).some((e) => e && e.best === e.max) },
  { id: 'replay', title: L('עיון בתיק סגור', 'Cold Case Review'), description: L('שחקו מחדש חקירה שהושלמה.', 'Replay a completed investigation.'), icon: 'rotate', test: (s) => results(s).some((r) => r.completions >= 2) },
]);

/** Ids of achievements newly earned by this save. */
export function newlyUnlocked(s: SaveData): string[] {
  return ACHIEVEMENTS().filter((a) => !s.achievements[a.id] && a.test(s)).map((a) => a.id);
}
