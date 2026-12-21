import type { LatLon, Task } from './types';
import { haversineKm } from '../utils/geo-math';

export interface CheckResult {
  correct: boolean;
  /** Parts correct out of total, for feedback. */
  right: number;
  total: number;
  message: string;
}

const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));
const linkKey = (l: [string, string]) => [...l].sort().join('|');

export function checkAnswer(task: Task, answer: unknown): CheckResult {
  switch (task.type) {
    case 'choice':
    case 'mapCountry':
    case 'flag': {
      const sel = (answer as string[]) ?? [];
      const correct = task.correct;
      const right = sel.filter((s) => correct.includes(s)).length;
      const wrongPicks = sel.length - right;
      const ok = sameSet(sel, correct);
      let message = ok ? 'Correct.' : 'Not quite.';
      if (!ok && correct.length > 1) {
        message = `${right} of ${correct.length} correct${wrongPicks ? `, ${wrongPicks} incorrect selection${wrongPicks > 1 ? 's' : ''}` : ''}.`;
      }
      return { correct: ok, right, total: correct.length, message };
    }
    case 'mapPin': {
      const p = answer as LatLon | undefined;
      if (!p) return { correct: false, right: 0, total: 1, message: 'Drop a pin on the map first.' };
      const d = haversineKm(p, task.target);
      const ok = d <= task.radiusKm;
      return {
        correct: ok,
        right: ok ? 1 : 0,
        total: 1,
        message: ok ? `Correct — ${Math.round(d)} km from the target.` : `Your pin is about ${Math.round(d)} km away. Needs to be within ${task.radiusKm} km.`,
      };
    }
    case 'match': {
      const a = (answer as Record<string, string>) ?? {};
      const keys = Object.keys(task.pairs);
      const right = keys.filter((k) => a[k] === task.pairs[k]).length;
      const ok = right === keys.length;
      return { correct: ok, right, total: keys.length, message: ok ? 'All pairs correct.' : `${right} of ${keys.length} pairs correct.` };
    }
    case 'timeline': {
      const order = (answer as string[]) ?? [];
      const right = task.order.filter((id, i) => order[i] === id).length;
      const ok = right === task.order.length;
      return { correct: ok, right, total: task.order.length, message: ok ? 'Timeline reconstructed.' : `${right} of ${task.order.length} events are in the right position.` };
    }
    case 'deduction': {
      const links = ((answer as [string, string][]) ?? []).map(linkKey);
      const req = task.links.map(linkKey);
      const right = req.filter((k) => links.includes(k)).length;
      const extra = links.filter((k) => !req.includes(k)).length;
      const ok = right === req.length && extra === 0;
      return {
        correct: ok,
        right,
        total: req.length,
        message: ok ? 'Every connection holds up.' : `${right} of ${req.length} required connections found${extra ? `, ${extra} unsupported connection${extra > 1 ? 's' : ''}` : ''}.`,
      };
    }
    case 'elimination': {
      const eliminated = (answer as string[]) ?? [];
      const shouldGo = task.theories.map((t) => t.id).filter((id) => id !== task.keep);
      const right = shouldGo.filter((id) => eliminated.includes(id)).length;
      const keptWrongly = eliminated.includes(task.keep);
      const ok = right === shouldGo.length && !keptWrongly;
      return {
        correct: ok,
        right,
        total: shouldGo.length,
        message: ok
          ? 'Only the supported theory remains.'
          : keptWrongly
            ? 'You eliminated a theory the evidence supports.'
            : `${right} of ${shouldGo.length} false theories eliminated.`,
      };
    }
  }
}

/** The correct answer for a task, used by "Reveal answer" and tests. */
export function solutionFor(task: Task): unknown {
  switch (task.type) {
    case 'choice':
    case 'mapCountry':
    case 'flag':
      return [...task.correct];
    case 'mapPin':
      return { ...task.target };
    case 'match':
      return { ...task.pairs };
    case 'timeline':
      return [...task.order];
    case 'deduction':
      return task.links.map((l) => [...l]);
    case 'elimination':
      return task.theories.map((t) => t.id).filter((id) => id !== task.keep);
  }
}
