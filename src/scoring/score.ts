import type { CaseSession, Grade, Scenario, ScoreBreakdown, ScoreKind, Task, TaskState } from '../game/types';

/** Base points per scoring kind (from the game design brief). */
export const BASE_POINTS: Record<ScoreKind, number> = {
  identification: 100,
  geo: 50,
  evidence: 50,
  timeline: 100,
  reasoning: 100,
  conclusion: 200,
};

export const WRONG_PENALTY = 20;
export const HINT_PENALTY = 15;
/** After this many wrong attempts the task's remaining value is halved. */
export const REPEAT_FAIL_THRESHOLD = 3;
/** Wrong attempts after which "Reveal answer" becomes available. */
export const REVEAL_AFTER = 2;
export const TIME_BONUS_MAX = 100;
export const EVIDENCE_REPORT_POINTS = 50;

export function taskPoints(task: Task): number {
  return task.points ?? BASE_POINTS[task.score];
}

/** Points earned for a task solved after `wrong` failed attempts and `hints` hints. */
export function earnedFor(task: Task, wrong: number, hints: number): number {
  const base = taskPoints(task);
  let pts = base - wrong * WRONG_PENALTY - hints * HINT_PENALTY;
  if (wrong >= REPEAT_FAIL_THRESHOLD) pts = Math.floor(pts / 2);
  return Math.max(Math.round(base * 0.1), pts);
}

export function timeBonus(elapsedMs: number, parMinutes: number): number {
  const par = parMinutes * 60_000;
  if (elapsedMs <= par) return TIME_BONUS_MAX;
  const over = elapsedMs - par;
  const window = par * 2; // bonus decays to zero at 3x par
  return Math.max(0, Math.round(TIME_BONUS_MAX * (1 - over / window)));
}

/** Evidence selection score for the final report. */
export function evidenceSelectionScore(scenario: Scenario, selected: string[]): number {
  const req = scenario.report.requiredEvidence;
  const ok = new Set([...req, ...scenario.report.acceptableEvidence]);
  const hits = selected.filter((id) => req.includes(id)).length;
  const irrelevant = selected.filter((id) => !ok.has(id)).length;
  const raw = (EVIDENCE_REPORT_POINTS * hits) / req.length - irrelevant * 10;
  return Math.max(0, Math.round(raw));
}

export function gradeFor(percent: number): Grade {
  if (percent >= 90) return 'gold';
  if (percent >= 70) return 'silver';
  if (percent >= 50) return 'bronze';
  return 'none';
}

export function maxScore(scenario: Scenario): number {
  return (
    scenario.tasks.reduce((s, t) => s + taskPoints(t), 0) +
    BASE_POINTS.conclusion +
    EVIDENCE_REPORT_POINTS +
    TIME_BONUS_MAX
  );
}

function bucket(kind: ScoreKind): 'correctness' | 'evidence' | 'reasoning' {
  if (kind === 'identification' || kind === 'geo') return 'correctness';
  if (kind === 'evidence') return 'evidence';
  return 'reasoning';
}

/** Compute the final investigation report score. */
export function computeBreakdown(
  scenario: Scenario,
  session: CaseSession,
  conclusionId: string,
  citedEvidence: string[],
): ScoreBreakdown {
  const b = { correctness: 0, correctnessMax: 0, evidence: 0, evidenceMax: 0, reasoning: 0, reasoningMax: 0 };
  let hintsUsed = 0;
  let wrongAnswers = 0;
  let hintPenalty = 0;
  for (const task of scenario.tasks) {
    const st: TaskState = session.tasks[task.id] ?? { status: 'open', wrong: 0, hints: 0, earned: 0 };
    const key = bucket(task.score);
    b[key] += st.status === 'solved' ? st.earned : 0;
    b[`${key}Max` as const] += taskPoints(task);
    hintsUsed += st.hints;
    wrongAnswers += st.wrong;
    hintPenalty += st.hints * HINT_PENALTY;
  }
  const evidencePts = evidenceSelectionScore(scenario, citedEvidence);
  b.evidence += evidencePts;
  b.evidenceMax += EVIDENCE_REPORT_POINTS;

  const conclusionCorrect = conclusionId === scenario.report.correct;
  const conclusion = conclusionCorrect ? BASE_POINTS.conclusion : 0;
  if (!conclusionCorrect) wrongAnswers += 1;
  const tb = conclusionCorrect ? timeBonus(session.elapsedMs, scenario.parMinutes) : 0;

  const total = b.correctness + b.evidence + b.reasoning + conclusion + tb;
  const max = maxScore(scenario);
  const percent = Math.round((total / max) * 100);
  return {
    ...b,
    conclusion,
    conclusionMax: BASE_POINTS.conclusion,
    timeBonus: tb,
    timeBonusMax: TIME_BONUS_MAX,
    hintPenalty,
    hintsUsed,
    wrongAnswers,
    total,
    max,
    percent,
    grade: gradeFor(percent),
    conclusionCorrect,
    elapsedMs: session.elapsedMs,
  };
}
