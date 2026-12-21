import type { Continent, Task } from '../../game/types';
import { seededShuffle } from '../../utils/geo-math';
import { CONTINENTS, COUNTRIES, type CountryInfo } from './geo-data';

export const EXPLORER_POINTS_PER_TASK = 50;

function pickOptions(pool: CountryInfo[], answer: CountryInfo, seed: string, n = 4): CountryInfo[] {
  const others = seededShuffle(pool.filter((c) => c.id !== answer.id), seed).slice(0, n - 1);
  return seededShuffle([answer, ...others], seed + 'o');
}

const fmt = (lat: number, lon: number) =>
  `\u2066${Math.abs(lat).toFixed(2)}° ${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lon).toFixed(2)}° ${lon >= 0 ? 'E' : 'W'}\u2069`;

/** Build a six-question field mission for a continent. `seed` varies the questions between plays. */
export function buildExplorerMission(continent: Continent, seed: string): Task[] {
  const pool = COUNTRIES.filter((c) => c.continent === continent);
  const focus = CONTINENTS.find((c) => c.id === continent)!.focus;
  const order = seededShuffle(pool, seed);
  const mapPool = order.filter((c) => c.mapOk);
  const [a, b, d, e] = order;
  const m1 = mapPool[0];
  const m2 = mapPool.find((c) => c !== m1) ?? mapPool[0];
  const base = { module: 'analysis' as const, score: 'geo' as const, points: EXPLORER_POINTS_PER_TASK };

  const tasks: Task[] = [
    {
      ...base,
      id: 'landmark',
      type: 'choice',
      title: 'נקודת ציון',
      prompt: `באיזו מדינה נמצא האתר ${a.landmark}?`,
      options: pickOptions(pool, a, seed + 'a').map((c) => ({ id: c.id, label: c.name })),
      correct: [a.id],
      hints: [a.fact.replace(a.landmark, '███')],
      explanation: `${a.landmark} נמצא ב${a.name}. ${a.fact}`,
    },
    {
      ...base,
      id: 'capital',
      type: 'choice',
      title: 'עיר בירה',
      prompt: `מהי עיר הבירה של ${b.name}?`,
      options: pickOptions(pool, b, seed + 'b').map((c) => ({ id: c.id, label: c.capital })),
      correct: [b.id],
      hints: [`הקואורדינטות שלה הן בערך ${fmt(b.capitalLat, b.capitalLon)}.`],
      explanation: `${b.capital} היא עיר הבירה של ${b.name}.`,
    },
    {
      ...base,
      id: 'locate1',
      type: 'mapCountry',
      module: 'map',
      title: 'איתור מדינה',
      prompt: `מצאו את ${m1.name} במפה ובחרו בה.`,
      correct: [m1.id],
      focus,
      hints: [`עיר הבירה שלה, ${m1.capital}, נמצאת ב-${fmt(m1.capitalLat, m1.capitalLon)}.`],
      explanation: `${m1.name}: עיר הבירה ${m1.capital}.`,
    },
    {
      ...base,
      id: 'coords',
      type: 'choice',
      title: 'קואורדינטות',
      prompt: `איזו עיר בירה נמצאת ב-${fmt(d.capitalLat, d.capitalLon)}?`,
      options: pickOptions(pool, d, seed + 'd').map((c) => ({ id: c.id, label: `${c.capital} (${c.name})` })),
      correct: [d.id],
      hints: ['N פירושו צפונית לקו המשווה ו-S דרומית לו; W פירושו מערבית לגריניץ׳ ו-E מזרחית לו.'],
      explanation: `${d.capital} (${d.name}) נמצאת ב-${fmt(d.capitalLat, d.capitalLon)}.`,
    },
    {
      ...base,
      id: 'locate2',
      type: 'mapCountry',
      module: 'map',
      title: 'איתור מדינה',
      prompt: `מצאו את ${m2.name} במפה ובחרו בה.`,
      correct: [m2.id],
      focus,
      hints: [`חפשו בסביבת ${fmt(m2.capitalLat, m2.capitalLon)}.`],
      explanation: `${m2.name}: עיר הבירה ${m2.capital}.`,
    },
    {
      ...base,
      id: 'pin',
      type: 'mapPin',
      module: 'map',
      title: 'נעיצת סיכה בבירה',
      prompt: `נעצו סיכה ב${e.capital}, עיר הבירה של ${e.name} (ברדיוס של עד 400 ק״מ).`,
      target: { lat: e.capitalLat, lon: e.capitalLon },
      radiusKm: 400,
      focus,
      hints: [`${e.capital} נמצאת בערך ב-${fmt(e.capitalLat, e.capitalLon)}.`],
      explanation: `${e.capital} נמצאת ב-${fmt(e.capitalLat, e.capitalLon)}.`,
    },
  ];
  return tasks;
}
