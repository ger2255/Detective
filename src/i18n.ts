import type { Continent, Difficulty } from './game/types';

/** Interface languages. Hebrew is the default; English is offered through the language toggle. */
export type Lang = 'he' | 'en';

export const DEFAULT_LANG: Lang = 'he';

let current: Lang = DEFAULT_LANG;

export const getLang = (): Lang => current;
export const isRtl = (): boolean => current === 'he';

/** Sets the active language and mirrors it onto <html lang/dir>. Idempotent. */
export function setLang(lang: Lang): void {
  current = lang;
  if (typeof document !== 'undefined') {
    const el = document.documentElement;
    if (el.lang !== lang) el.lang = lang;
    const dir = lang === 'he' ? 'rtl' : 'ltr';
    if (el.dir !== dir) el.dir = dir;
  }
}

/** Picks the string for the active language: L('שלום', 'Hello'). */
export function L<T>(he: T, en: T): T {
  return current === 'he' ? he : en;
}

/** A record whose values are looked up in the active language at read time. */
function bilingual<K extends string>(table: Record<K, readonly [string, string]>): Record<K, string> {
  return new Proxy({} as Record<K, string>, {
    get: (_t, key: string) => {
      const pair = (table as Record<string, readonly [string, string]>)[key];
      return pair ? L(pair[0], pair[1]) : undefined;
    },
  });
}

// Display labels for values that are stored as stable English ids.

export const DIFFICULTY_LABEL = bilingual<Difficulty>({
  Rookie: ['מתחיל', 'Rookie'],
  Agent: ['סוכן', 'Agent'],
  Expert: ['מומחה', 'Expert'],
});

export const CONTINENT_LABEL = bilingual<Continent>({
  Europe: ['אירופה', 'Europe'],
  Asia: ['אסיה', 'Asia'],
  Africa: ['אפריקה', 'Africa'],
  'North America': ['צפון אמריקה', 'North America'],
  'South America': ['דרום אמריקה', 'South America'],
  Oceania: ['אוקיאניה', 'Oceania'],
});

const REGION_LABEL = bilingual<string>({
  Europe: ['אירופה', 'Europe'],
  Asia: ['אסיה', 'Asia'],
  Africa: ['אפריקה', 'Africa'],
  'North America': ['צפון אמריקה', 'North America'],
  'South America': ['דרום אמריקה', 'South America'],
  Oceania: ['אוקיאניה', 'Oceania'],
  International: ['בינלאומי', 'International'],
  Worldwide: ['כל העולם', 'Worldwide'],
});

export const regionLabel = (r: string) => REGION_LABEL[r] ?? r;

export const GRADE_LABEL = bilingual<string>({
  gold: ['זהב', 'Gold'],
  silver: ['כסף', 'Silver'],
  bronze: ['ארד', 'Bronze'],
  none: ['ללא דירוג', 'Unranked'],
});
