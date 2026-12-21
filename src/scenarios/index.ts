import type { Scenario } from '../game/types';
import { L } from '../i18n';
import * as he from './he';
import * as en from './en';

const HE: Scenario[] = [he.tokyoPhoto, he.pragueRoute, he.andesExpedition, he.digitalIdentity, he.worldHeritage];
const EN: Scenario[] = [en.tokyoPhoto, en.pragueRoute, en.andesExpedition, en.digitalIdentity, en.worldHeritage];

/** Both language editions, for tests. They share ids, tasks and answers. */
export const SCENARIO_EDITIONS = { he: HE, en: EN } as const;

/** Registry of investigations in the active language. To add a case, write it in he/ and en/ and add it here. */
export function scenarios(): Scenario[] {
  return L(HE, EN);
}

export function getScenario(id: string): Scenario | undefined {
  return scenarios().find((s) => s.id === id);
}
