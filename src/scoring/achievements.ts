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
  { id: 'recruit', title: 'Bureau Recruit', description: 'Finish the training tutorial.', icon: 'graduation', test: (s) => s.tutorialDone },
  { id: 'first-case', title: 'First Case Closed', description: 'Complete any investigation.', icon: 'folder-check', test: (s) => results(s).length >= 1 },
  { id: 'forensics', title: 'Metadata Specialist', description: 'Complete both digital forensics cases.', icon: 'scan', test: (s) => !!s.results['tokyo-photo'] && !!s.results['digital-identity'] },
  { id: 'all-cases', title: 'Global Investigator', description: 'Complete all five investigations.', icon: 'globe', test: (s) => SCENARIOS.every((sc) => s.results[sc.id]) },
  { id: 'gold-any', title: 'Gold Standard', description: 'Earn a Gold grade on any case.', icon: 'medal', test: (s) => results(s).some((r) => r.bestGrade === 'gold') },
  { id: 'gold-all', title: 'Legend of the Bureau', description: 'Earn a Gold grade on every case.', icon: 'crown', test: (s) => SCENARIOS.every((sc) => s.results[sc.id]?.bestGrade === 'gold') },
  { id: 'no-hints', title: 'Pure Deduction', description: 'Complete a case without using any hints.', icon: 'brain', test: (s) => results(s).some((r) => r.last.hintsUsed === 0 && r.last.conclusionCorrect) },
  { id: 'flawless', title: 'Flawless', description: 'Complete a case with no wrong answers.', icon: 'shield-check', test: (s) => results(s).some((r) => r.last.wrongAnswers === 0) },
  { id: 'speed', title: 'Rapid Response', description: 'Earn the full time bonus on a case.', icon: 'timer', test: (s) => results(s).some((r) => r.last.timeBonus === r.last.timeBonusMax) },
  { id: 'eagle-eye', title: 'Eagle Eye', description: 'Discover 15 photo details with the inspector.', icon: 'eye', test: (s) => s.stats.hotspotsFound >= 15 },
  { id: 'explorer', title: 'Field Explorer', description: 'Complete a World Explorer mission.', icon: 'compass', test: (s) => Object.keys(s.explorer).length >= 1 },
  { id: 'cartographer', title: 'Cartographer', description: 'Complete a World Explorer mission on all six continents.', icon: 'map', test: (s) => ALL_CONTINENTS.every((c) => s.explorer[c]) },
  { id: 'map-master', title: 'Map Master', description: 'Score 100% on a World Explorer mission.', icon: 'target', test: (s) => Object.values(s.explorer).some((e) => e && e.best === e.max) },
  { id: 'replay', title: 'Cold Case Review', description: 'Replay a completed investigation.', icon: 'rotate', test: (s) => results(s).some((r) => r.completions >= 2) },
];

/** Ids of achievements newly earned by this save. */
export function newlyUnlocked(s: SaveData): string[] {
  return ACHIEVEMENTS.filter((a) => !s.achievements[a.id] && a.test(s)).map((a) => a.id);
}
