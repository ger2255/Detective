import { describe, expect, it } from 'vitest';
import { earnedFor, evidenceSelectionScore, gradeFor, timeBonus, BASE_POINTS, computeBreakdown, maxScore } from '../../src/scoring/score';
import { scenarios } from '../../src/scenarios';
import type { Task, CaseSession } from '../../src/game/types';
import { newlyUnlocked } from '../../src/scoring/achievements';
import { rankFor, leaderboard } from '../../src/scoring/rank';
import { freshSave } from '../../src/storage/save';

const tokyo = scenarios()[0];
const idTask = tokyo.tasks.find((t) => t.score === 'identification') as Task;

describe('task scoring', () => {
  it('awards full points with no mistakes', () => {
    expect(earnedFor(idTask, 0, 0)).toBe(BASE_POINTS.identification);
  });
  it('deducts for wrong answers and hints', () => {
    expect(earnedFor(idTask, 1, 0)).toBe(80);
    expect(earnedFor(idTask, 0, 2)).toBe(70);
  });
  it('halves after repeated failures and never drops below 10%', () => {
    expect(earnedFor(idTask, 3, 0)).toBe(20);
    expect(earnedFor(idTask, 9, 2)).toBe(10);
  });
});

describe('time bonus and grades', () => {
  it('gives the full bonus within par and decays to zero at 3x par', () => {
    expect(timeBonus(5 * 60_000, 10)).toBe(100);
    expect(timeBonus(20 * 60_000, 10)).toBe(50);
    expect(timeBonus(40 * 60_000, 10)).toBe(0);
  });
  it('maps percentages to medals', () => {
    expect(gradeFor(95)).toBe('gold');
    expect(gradeFor(75)).toBe('silver');
    expect(gradeFor(55)).toBe('bronze');
    expect(gradeFor(10)).toBe('none');
  });
  it('scores evidence selection with penalties for irrelevant picks', () => {
    expect(evidenceSelectionScore(tokyo, tokyo.report.requiredEvidence)).toBe(50);
    expect(evidenceSelectionScore(tokyo, [...tokyo.report.requiredEvidence, ...tokyo.report.acceptableEvidence])).toBe(50);
    expect(evidenceSelectionScore(tokyo, tokyo.report.requiredEvidence.slice(0, 2))).toBe(25);
    expect(evidenceSelectionScore(tokyo, [])).toBe(0);
  });
});

describe('final report', () => {
  const session = (status: 'solved' | 'open', hints = 0): CaseSession => ({
    scenarioId: tokyo.id,
    startedAt: 0,
    elapsedMs: 30 * 60_000,
    tasks: Object.fromEntries(tokyo.tasks.map((t) => [t.id, { status, wrong: 0, hints, earned: status === 'solved' ? earnedFor(t, 0, hints) : 0 }])),
    relevant: [],
    viewed: [],
    hotspots: [],
    boardLinks: [],
    submitted: false,
  });
  it('gives no conclusion points or time bonus for a wrong conclusion', () => {
    const b = computeBreakdown(tokyo, session('solved'), 'b', tokyo.report.requiredEvidence);
    expect(b.conclusion).toBe(0);
    expect(b.timeBonus).toBe(0);
    expect(b.conclusionCorrect).toBe(false);
  });
  it('reports hints and their penalty', () => {
    const b = computeBreakdown(tokyo, session('solved', 1), 'a', tokyo.report.requiredEvidence);
    expect(b.hintsUsed).toBe(tokyo.tasks.length);
    expect(b.hintPenalty).toBe(15 * tokyo.tasks.length);
    expect(b.total).toBeLessThan(maxScore(tokyo));
  });
  it('unresolved tasks score zero', () => {
    const b = computeBreakdown(tokyo, session('open'), 'a', tokyo.report.requiredEvidence);
    expect(b.correctness).toBe(0);
    expect(b.total).toBe(200 + 50 + b.timeBonus);
  });
});

describe('achievements and rank', () => {
  it('starts as a trainee with nothing unlocked', () => {
    const s = freshSave();
    s.player = { name: 'Test', createdAt: 0 };
    expect(newlyUnlocked(s)).toEqual([]);
    expect(rankFor(s).id).toBe('trainee');
  });
  it('unlocks achievements and ranks from results', () => {
    const s = freshSave();
    s.player = { name: 'Test', createdAt: 0 };
    s.tutorialDone = true;
    for (const sc of scenarios()) {
      const max = maxScore(sc);
      s.results[sc.id] = {
        scenarioId: sc.id,
        bestScore: max,
        bestPercent: 100,
        bestGrade: 'gold',
        bestTimeMs: 1000,
        completions: 2,
        completedAt: 0,
        last: { correctness: 0, correctnessMax: 0, evidence: 0, evidenceMax: 0, reasoning: 0, reasoningMax: 0, conclusion: 200, conclusionMax: 200, timeBonus: 100, timeBonusMax: 100, hintPenalty: 0, hintsUsed: 0, wrongAnswers: 0, total: max, max, percent: 100, grade: 'gold', conclusionCorrect: true, elapsedMs: 1000 },
      };
    }
    const got = newlyUnlocked(s);
    for (const id of ['recruit', 'first-case', 'forensics', 'all-cases', 'gold-any', 'gold-all', 'no-hints', 'flawless', 'speed', 'replay']) expect(got).toContain(id);
    expect(rankFor(s).id).toBe('gold');
    expect(leaderboard(s)[0].you).toBe(true);
  });
});
