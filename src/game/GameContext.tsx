import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { CaseResult, CaseSession, Continent, SaveData, ScoreBreakdown, Settings, TaskState } from './types';
import { checkAnswer, solutionFor, type CheckResult } from './check';
import { getScenario } from '../scenarios';
import { computeBreakdown, earnedFor } from '../scoring/score';
import { ACHIEVEMENTS, newlyUnlocked } from '../scoring/achievements';
import { freshSave, loadSave, writeSave, clearSave } from '../storage/save';
import { sound } from '../audio/sound';
import { L, setLang } from '../i18n';

export type Screen =
  | 'title'
  | 'newgame'
  | 'dashboard'
  | 'missions'
  | 'briefing'
  | 'workstation'
  | 'results'
  | 'achievements'
  | 'instructions'
  | 'settings'
  | 'explorer'
  | 'stats';

export interface Toast {
  id: number;
  title: string;
  body?: string;
  tone: 'info' | 'success' | 'error' | 'achievement';
}

const EMPTY_TASK: TaskState = { status: 'open', wrong: 0, hints: 0, earned: 0 };

export function newSession(scenarioId: string): CaseSession {
  return { scenarioId, startedAt: Date.now(), elapsedMs: 0, tasks: {}, relevant: [], viewed: [], hotspots: [], boardLinks: [], submitted: false };
}

interface Ctx {
  save: SaveData;
  screen: Screen;
  param: string | null;
  go: (screen: Screen, param?: string | null) => void;
  back: () => void;
  toasts: Toast[];
  toast: (t: Omit<Toast, 'id'>) => void;
  dismissToast: (id: number) => void;
  startNewGame: (name: string) => void;
  finishTutorial: () => void;
  openCase: (id: string) => void;
  beginCase: (id: string, restart?: boolean) => void;
  session: (id: string) => CaseSession | undefined;
  updateSession: (id: string, fn: (s: CaseSession) => CaseSession) => void;
  viewEvidence: (caseId: string, evId: string) => void;
  toggleRelevant: (caseId: string, evId: string) => void;
  findHotspot: (caseId: string, key: string) => void;
  takeHint: (caseId: string, taskId: string) => void;
  submitAnswer: (caseId: string, taskId: string, answer: unknown) => CheckResult;
  revealTask: (caseId: string, taskId: string) => void;
  tick: (caseId: string, ms: number) => void;
  submitReport: (caseId: string, conclusion: string, cited: string[]) => ScoreBreakdown;
  completeExplorer: (continent: Continent, score: number, max: number, correct: number, wrong: number, hints: number) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  renamePlayer: (name: string) => void;
  resetGame: () => void;
}

const GameCtx = createContext<Ctx | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [save, setSave] = useState<SaveData>(() => loadSave());
  const [screen, setScreen] = useState<Screen>('title');
  const [param, setParam] = useState<string | null>(null);
  const history = useRef<{ screen: Screen; param: string | null }[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(1);
  const saveRef = useRef(save);
  saveRef.current = save;
  // Apply the interface language before any child renders, so every L() call below sees it.
  setLang(save.settings.language);

  // Debounced autosave.
  useEffect(() => {
    const t = window.setTimeout(() => writeSave(save), 250);
    return () => window.clearTimeout(t);
  }, [save]);
  useEffect(() => {
    const flush = () => writeSave(saveRef.current);
    window.addEventListener('pagehide', flush);
    window.addEventListener('beforeunload', flush);
    return () => {
      window.removeEventListener('pagehide', flush);
      window.removeEventListener('beforeunload', flush);
    };
  }, []);

  // Sound settings.
  useEffect(() => {
    sound.configure({ enabled: save.settings.sound, sfx: save.settings.sfx, music: save.settings.music });
  }, [save.settings.sound, save.settings.sfx, save.settings.music]);

  // Text size & motion preferences on <html>.
  useEffect(() => {
    document.documentElement.dataset.text = save.settings.textSize;
    document.documentElement.dataset.motion = save.settings.reducedMotion ? 'reduced' : 'full';
  }, [save.settings.textSize, save.settings.reducedMotion]);

  const toast = useCallback((t: Omit<Toast, 'id'>) => {
    const id = toastId.current++;
    setToasts((ts) => [...ts.slice(-3), { ...t, id }]);
    window.setTimeout(() => setToasts((ts) => ts.filter((x) => x.id !== id)), t.tone === 'achievement' ? 5000 : 3200);
  }, []);
  const dismissToast = useCallback((id: number) => setToasts((ts) => ts.filter((x) => x.id !== id)), []);

  // Achievements are evaluated whenever the save changes.
  useEffect(() => {
    if (!save.player) return;
    const fresh = newlyUnlocked(save);
    if (!fresh.length) return;
    const now = Date.now();
    setSave((s) => ({ ...s, achievements: { ...s.achievements, ...Object.fromEntries(fresh.map((id) => [id, now])) } }));
    fresh.forEach((id) => {
      const a = ACHIEVEMENTS().find((x) => x.id === id)!;
      toast({ title: L(`הישג חדש: ${a.title}`, `Achievement unlocked: ${a.title}`), body: a.description, tone: 'achievement' });
    });
    sound.play('achievement');
  }, [save, toast]);

  const here = useRef<{ screen: Screen; param: string | null }>({ screen, param });
  here.current = { screen, param };

  const go = useCallback((next: Screen, p: string | null = null) => {
    history.current.push(here.current);
    if (history.current.length > 30) history.current.shift();
    setScreen(next);
    setParam(p);
    try {
      window.scrollTo(0, 0);
    } catch {
      /* jsdom */
    }
  }, []);

  const back = useCallback(() => {
    let prev = history.current.pop();
    // Never step back into a finished flow (workstation/results/new game).
    while (prev && (prev.screen === 'workstation' || prev.screen === 'results' || prev.screen === 'newgame')) prev = history.current.pop();
    setScreen(prev?.screen ?? 'dashboard');
    setParam(prev?.param ?? null);
  }, []);

  const updateSession = useCallback((id: string, fn: (s: CaseSession) => CaseSession) => {
    setSave((s) => {
      const cur = s.sessions[id] ?? newSession(id);
      return { ...s, sessions: { ...s.sessions, [id]: fn(cur) } };
    });
  }, []);

  const startNewGame = useCallback(
    (name: string) => {
      const fresh = freshSave();
      fresh.settings = saveRef.current.settings;
      fresh.player = { name: name.trim() || L('בלש', 'Detective'), createdAt: Date.now() };
      setSave(fresh);
      history.current = [];
      go('dashboard');
    },
    [go],
  );

  const finishTutorial = useCallback(() => setSave((s) => ({ ...s, tutorialDone: true })), []);

  const openCase = useCallback((id: string) => go('briefing', id), [go]);

  const beginCase = useCallback(
    (id: string, restart = false) => {
      setSave((s) => {
        const existing = s.sessions[id];
        const session = !existing || restart || existing.submitted ? newSession(id) : existing;
        return { ...s, currentMission: id, sessions: { ...s.sessions, [id]: session } };
      });
      go('workstation', id);
    },
    [go],
  );

  const viewEvidence = useCallback(
    (caseId: string, evId: string) => {
      const sess = saveRef.current.sessions[caseId];
      if (sess?.viewed.includes(evId)) return;
      setSave((s) => {
        const cur = s.sessions[caseId] ?? newSession(caseId);
        if (cur.viewed.includes(evId)) return s;
        return {
          ...s,
          stats: { ...s.stats, evidenceOpened: s.stats.evidenceOpened + 1 },
          sessions: { ...s.sessions, [caseId]: { ...cur, viewed: [...cur.viewed, evId] } },
        };
      });
    },
    [],
  );

  const toggleRelevant = useCallback(
    (caseId: string, evId: string) =>
      updateSession(caseId, (cur) => ({
        ...cur,
        relevant: cur.relevant.includes(evId) ? cur.relevant.filter((x) => x !== evId) : [...cur.relevant, evId],
      })),
    [updateSession],
  );

  const findHotspot = useCallback(
    (caseId: string, key: string) => {
      const cur = saveRef.current.sessions[caseId];
      if (cur?.hotspots.includes(key)) return;
      sound.play('discover');
      setSave((s) => {
        const sess = s.sessions[caseId] ?? newSession(caseId);
        if (sess.hotspots.includes(key)) return s;
        return {
          ...s,
          stats: { ...s.stats, hotspotsFound: s.stats.hotspotsFound + 1 },
          sessions: { ...s.sessions, [caseId]: { ...sess, hotspots: [...sess.hotspots, key] } },
        };
      });
    },
    [],
  );

  const takeHint = useCallback(
    (caseId: string, taskId: string) => {
      sound.play('hint');
      setSave((s) => {
        const sess = s.sessions[caseId] ?? newSession(caseId);
        const t = sess.tasks[taskId] ?? EMPTY_TASK;
        return {
          ...s,
          stats: { ...s.stats, hintsUsed: s.stats.hintsUsed + 1 },
          sessions: { ...s.sessions, [caseId]: { ...sess, tasks: { ...sess.tasks, [taskId]: { ...t, hints: t.hints + 1 } } } },
        };
      });
    },
    [],
  );

  const submitAnswer = useCallback((caseId: string, taskId: string, answer: unknown): CheckResult => {
    const scenario = getScenario(caseId);
    const task = scenario?.tasks.find((t) => t.id === taskId);
    if (!scenario || !task) return { correct: false, right: 0, total: 0, message: L('משימה לא מוכרת.', 'Unknown task.') };
    const result = checkAnswer(task, answer);
    sound.play(result.correct ? 'correct' : 'wrong');
    setSave((s) => {
      const sess = s.sessions[caseId] ?? newSession(caseId);
      const t = sess.tasks[taskId] ?? EMPTY_TASK;
      if (t.status !== 'open') return s;
      const next: TaskState = result.correct
        ? { ...t, status: 'solved', earned: earnedFor(task, t.wrong, t.hints), answer }
        : { ...t, wrong: t.wrong + 1, answer };
      return {
        ...s,
        stats: {
          ...s.stats,
          correctAnswers: s.stats.correctAnswers + (result.correct ? 1 : 0),
          wrongAnswers: s.stats.wrongAnswers + (result.correct ? 0 : 1),
        },
        sessions: { ...s.sessions, [caseId]: { ...sess, tasks: { ...sess.tasks, [taskId]: next } } },
      };
    });
    return result;
  }, []);

  const revealTask = useCallback(
    (caseId: string, taskId: string) => {
      const task = getScenario(caseId)?.tasks.find((t) => t.id === taskId);
      if (!task) return;
      updateSession(caseId, (sess) => {
        const t = sess.tasks[taskId] ?? EMPTY_TASK;
        return { ...sess, tasks: { ...sess.tasks, [taskId]: { ...t, status: 'revealed', earned: 0, answer: solutionFor(task) } } };
      });
    },
    [updateSession],
  );

  const tick = useCallback((caseId: string, ms: number) => {
    setSave((s) => {
      const sess = s.sessions[caseId];
      if (!sess || sess.submitted) return s;
      return {
        ...s,
        stats: { ...s.stats, playMs: s.stats.playMs + ms },
        sessions: { ...s.sessions, [caseId]: { ...sess, elapsedMs: sess.elapsedMs + ms } },
      };
    });
  }, []);

  const submitReport = useCallback((caseId: string, conclusion: string, cited: string[]): ScoreBreakdown => {
    const scenario = getScenario(caseId)!;
    const sess = saveRef.current.sessions[caseId] ?? newSession(caseId);
    const b = computeBreakdown(scenario, sess, conclusion, cited);
    sound.play(b.conclusionCorrect ? 'complete' : 'wrong');
    setSave((s) => {
      const prev = s.results[caseId];
      const better = !prev || b.total > prev.bestScore;
      const result: CaseResult = {
        scenarioId: caseId,
        bestScore: better ? b.total : prev.bestScore,
        bestPercent: better ? b.percent : prev.bestPercent,
        bestGrade: better ? b.grade : prev.bestGrade,
        bestTimeMs: b.conclusionCorrect ? Math.min(prev?.bestTimeMs ?? Infinity, b.elapsedMs) : (prev?.bestTimeMs ?? 0),
        completions: (prev?.completions ?? 0) + 1,
        last: b,
        completedAt: Date.now(),
      };
      if (!Number.isFinite(result.bestTimeMs)) result.bestTimeMs = b.elapsedMs;
      return {
        ...s,
        currentMission: null,
        results: { ...s.results, [caseId]: result },
        stats: { ...s.stats, casesCompleted: s.stats.casesCompleted + 1 },
        sessions: { ...s.sessions, [caseId]: { ...sess, submitted: true } },
      };
    });
    return b;
  }, []);

  const completeExplorer = useCallback(
    (continent: Continent, score: number, max: number, correct: number, wrong: number, hints: number) => {
      setSave((s) => {
        const prev = s.explorer[continent];
        return {
          ...s,
          explorer: { ...s.explorer, [continent]: { best: Math.max(prev?.best ?? 0, score), max, plays: (prev?.plays ?? 0) + 1 } },
          stats: {
            ...s.stats,
            correctAnswers: s.stats.correctAnswers + correct,
            wrongAnswers: s.stats.wrongAnswers + wrong,
            hintsUsed: s.stats.hintsUsed + hints,
          },
        };
      });
    },
    [],
  );

  const updateSettings = useCallback((patch: Partial<Settings>) => setSave((s) => ({ ...s, settings: { ...s.settings, ...patch } })), []);
  const renamePlayer = useCallback(
    (name: string) => setSave((s) => (s.player ? { ...s, player: { ...s.player, name: name.trim() || s.player.name } } : s)),
    [],
  );

  const resetGame = useCallback(() => {
    clearSave();
    const fresh = freshSave();
    setSave(fresh);
    writeSave(fresh);
    history.current = [];
    setScreen('title');
    setParam(null);
  }, []);

  const session = useCallback((id: string) => save.sessions[id], [save.sessions]);

  const value = useMemo<Ctx>(
    () => ({
      save,
      screen,
      param,
      go,
      back,
      toasts,
      toast,
      dismissToast,
      startNewGame,
      finishTutorial,
      openCase,
      beginCase,
      session,
      updateSession,
      viewEvidence,
      toggleRelevant,
      findHotspot,
      takeHint,
      submitAnswer,
      revealTask,
      tick,
      submitReport,
      completeExplorer,
      updateSettings,
      renamePlayer,
      resetGame,
    }),
    [save, screen, param, go, back, toasts, toast, dismissToast, startNewGame, finishTutorial, openCase, beginCase, session, updateSession, viewEvidence, toggleRelevant, findHotspot, takeHint, submitAnswer, revealTask, tick, submitReport, completeExplorer, updateSettings, renamePlayer, resetGame],
  );

  return <GameCtx.Provider value={value}>{children}</GameCtx.Provider>;
}

export function useGame(): Ctx {
  const c = useContext(GameCtx);
  if (!c) throw new Error('useGame outside GameProvider');
  return c;
}
