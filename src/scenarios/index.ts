import type { Scenario } from '../game/types';
import { tokyoPhoto } from './tokyo-photo';
import { pragueRoute } from './prague-route';
import { andesExpedition } from './andes-expedition';
import { digitalIdentity } from './digital-identity';
import { worldHeritage } from './world-heritage';

/** Registry of investigations. To add a case, create a scenario file and add it here. */
export const SCENARIOS: Scenario[] = [tokyoPhoto, pragueRoute, andesExpedition, digitalIdentity, worldHeritage];

export function getScenario(id: string): Scenario | undefined {
  return SCENARIOS.find((s) => s.id === id);
}
