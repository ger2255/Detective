import type { SaveData } from '../game/types';
import { scenarios } from '../scenarios';
import { L } from '../i18n';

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
  const allGold = scenarios().every((sc) => s.results[sc.id]?.bestGrade === 'gold');
  if (allGold) return { id: 'gold', title: L('בלש זהב', 'Gold Detective') };
  if (silverPlus >= 3) return { id: 'silver', title: L('בלש כסף', 'Silver Detective'), next: L('השיגו ציון זהב בכל חמשת התיקים כדי להפוך לבלש זהב.', 'Earn Gold on all five cases to become a Gold Detective.') };
  if (solved >= 1) return { id: 'bronze', title: L('בלש ארד', 'Bronze Detective'), next: L('השיגו ציון כסף ומעלה בשלושה תיקים כדי להפוך לבלש כסף.', 'Earn Silver or better on three cases to become a Silver Detective.') };
  return { id: 'trainee', title: L('חוקר מתלמד', 'Trainee Investigator'), next: L('פתרו את התיק הראשון שלכם כדי להפוך לבלש ארד.', 'Solve your first case to become a Bronze Detective.') };
}

/** Fictional bureau leaderboard; the player is inserted by total score. */
export const RIVALS = () => ([
  { name: L('הסוכן אוקאפור', 'Agent Okafor'), score: 4100 },
  { name: L('הסוכנת לינדקוויסט', 'Agent Lindqvist'), score: 3350 },
  { name: L('הסוכן מורו', 'Agent Moreau'), score: 2600 },
  { name: L('הסוכנת טנקה', 'Agent Tanaka'), score: 1800 },
  { name: L('הסוכן סילבה', 'Agent Silva'), score: 1100 },
  { name: L('הסוכנת נובאק', 'Agent Novak'), score: 450 },
]);

export function leaderboard(s: SaveData): { name: string; score: number; you: boolean }[] {
  const you = { name: s.player?.name ?? L('את/ה', 'You'), score: totalScore(s), you: true };
  return [...RIVALS().map((r) => ({ ...r, you: false })), you].sort((a, b) => b.score - a.score);
}
