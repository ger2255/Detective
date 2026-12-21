import type { SaveData } from '../game/types';
import { SCENARIOS } from '../scenarios';

export interface Rank {
  id: 'trainee' | 'bronze' | 'silver' | 'gold';
  title: string;
  next?: string;
}

export function totalScore(s: SaveData): number {
  const cases = Object.values(s.results).reduce((a, r) => a + r.bestScore, 0);
  const explorer = Object.values(s.explorer).reduce((a, e) => a + (e?.best ?? 0), 0);
  return cases + explorer;
}

/**
 * Detective level from completed missions:
 * Bronze = 1+ case solved, Silver = 3+ cases at Silver or better, Gold = all cases at Gold.
 */
export function rankFor(s: SaveData): Rank {
  const res = Object.values(s.results);
  const solved = res.filter((r) => r.last.conclusionCorrect || r.bestGrade !== 'none').length;
  const silverPlus = res.filter((r) => r.bestGrade === 'silver' || r.bestGrade === 'gold').length;
  const allGold = SCENARIOS.every((sc) => s.results[sc.id]?.bestGrade === 'gold');
  if (allGold) return { id: 'gold', title: 'בלש זהב' };
  if (silverPlus >= 3) return { id: 'silver', title: 'בלש כסף', next: 'השיגו ציון זהב בכל חמשת התיקים כדי להפוך לבלש זהב.' };
  if (solved >= 1) return { id: 'bronze', title: 'בלש ארד', next: 'השיגו ציון כסף ומעלה בשלושה תיקים כדי להפוך לבלש כסף.' };
  return { id: 'trainee', title: 'חוקר מתלמד', next: 'פתרו את התיק הראשון שלכם כדי להפוך לבלש ארד.' };
}

/** Fictional bureau leaderboard; the player is inserted by total score. */
export const RIVALS = [
  { name: 'הסוכן אוקאפור', score: 4100 },
  { name: 'הסוכנת לינדקוויסט', score: 3350 },
  { name: 'הסוכן מורו', score: 2600 },
  { name: 'הסוכנת טנקה', score: 1800 },
  { name: 'הסוכן סילבה', score: 1100 },
  { name: 'הסוכנת נובאק', score: 450 },
];

export function leaderboard(s: SaveData): { name: string; score: number; you: boolean }[] {
  const you = { name: s.player?.name ?? 'את/ה', score: totalScore(s), you: true };
  return [...RIVALS.map((r) => ({ ...r, you: false })), you].sort((a, b) => b.score - a.score);
}
