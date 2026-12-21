import type { SaveData, Settings, Stats } from '../game/types';

export const SAVE_KEY = 'digital-detective.save';
export const SAVE_VERSION = 1;

export const DEFAULT_SETTINGS: Settings = {
  sound: true,
  music: false,
  sfx: true,
  reducedMotion: false,
  textSize: 'normal',
  language: 'he',
};

export const EMPTY_STATS: Stats = {
  casesCompleted: 0,
  hintsUsed: 0,
  correctAnswers: 0,
  wrongAnswers: 0,
  playMs: 0,
  evidenceOpened: 0,
  hotspotsFound: 0,
};

export function freshSave(): SaveData {
  return {
    version: SAVE_VERSION,
    player: null,
    tutorialDone: false,
    settings: { ...DEFAULT_SETTINGS },
    currentMission: null,
    sessions: {},
    results: {},
    explorer: {},
    achievements: {},
    stats: { ...EMPTY_STATS },
  };
}

/** Bring older or partial saves up to the current shape. */
export function migrate(raw: unknown): SaveData {
  const base = freshSave();
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Partial<SaveData>;
  return {
    ...base,
    ...r,
    version: SAVE_VERSION,
    settings: { ...base.settings, ...(r.settings ?? {}) },
    stats: { ...base.stats, ...(r.stats ?? {}) },
    sessions: r.sessions ?? {},
    results: r.results ?? {},
    explorer: r.explorer ?? {},
    achievements: r.achievements ?? {},
  };
}

export function loadSave(storage: Storage | undefined = globalThis.localStorage): SaveData {
  try {
    const txt = storage?.getItem(SAVE_KEY);
    return txt ? migrate(JSON.parse(txt)) : freshSave();
  } catch {
    return freshSave();
  }
}

export function writeSave(data: SaveData, storage: Storage | undefined = globalThis.localStorage): boolean {
  try {
    storage?.setItem(SAVE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function hasProgress(data: SaveData): boolean {
  return data.player !== null;
}

export function clearSave(storage: Storage | undefined = globalThis.localStorage): void {
  try {
    storage?.removeItem(SAVE_KEY);
  } catch {
    /* storage unavailable */
  }
}
