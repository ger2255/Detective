import type { Continent, Difficulty } from './game/types';

// Hebrew display labels for values that are stored as stable English ids.

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  Rookie: 'מתחיל',
  Agent: 'סוכן',
  Expert: 'מומחה',
};

export const CONTINENT_LABEL: Record<Continent, string> = {
  Europe: 'אירופה',
  Asia: 'אסיה',
  Africa: 'אפריקה',
  'North America': 'צפון אמריקה',
  'South America': 'דרום אמריקה',
  Oceania: 'אוקיאניה',
};

const REGION_LABEL: Record<string, string> = { ...CONTINENT_LABEL, International: 'בינלאומי', Worldwide: 'כל העולם' };

export const regionLabel = (r: string) => REGION_LABEL[r] ?? r;

/** Hebrew count phrase with the right singular form, e.g. plural(1, 'משימה', 'משימות') → "משימה אחת". */
export function plural(n: number, one: string, many: string, oneWord = 'אחת'): string {
  return n === 1 ? `${one} ${oneWord}` : `${n} ${many}`;
}

export const GRADE_LABEL: Record<string, string> = { gold: 'זהב', silver: 'כסף', bronze: 'ארד', none: 'ללא דירוג' };
