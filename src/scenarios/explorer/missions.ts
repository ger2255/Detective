import type { Continent, Task } from '../../game/types';
import { seededShuffle } from '../../utils/geo-math';
import { CONTINENTS, COUNTRIES, type CountryInfo } from './geo-data';

export const EXPLORER_POINTS_PER_TASK = 50;

function pickOptions(pool: CountryInfo[], answer: CountryInfo, seed: string, n = 4): CountryInfo[] {
  const others = seededShuffle(pool.filter((c) => c.id !== answer.id), seed).slice(0, n - 1);
  return seededShuffle([answer, ...others], seed + 'o');
}

const fmt = (lat: number, lon: number) =>
  `${Math.abs(lat).toFixed(2)}° ${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lon).toFixed(2)}° ${lon >= 0 ? 'E' : 'W'}`;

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
      title: 'Landmark',
      prompt: `In which country would you find ${a.landmark}?`,
      options: pickOptions(pool, a, seed + 'a').map((c) => ({ id: c.id, label: c.name })),
      correct: [a.id],
      hints: [a.fact.replace(a.landmark, 'this landmark')],
      explanation: `${a.landmark} is in ${a.name}. ${a.fact}`,
    },
    {
      ...base,
      id: 'capital',
      type: 'choice',
      title: 'Capital city',
      prompt: `What is the capital of ${b.name}?`,
      options: pickOptions(pool, b, seed + 'b').map((c) => ({ id: c.id, label: c.capital })),
      correct: [b.id],
      hints: [`Its coordinates are about ${fmt(b.capitalLat, b.capitalLon)}.`],
      explanation: `${b.capital} is the capital of ${b.name}.`,
    },
    {
      ...base,
      id: 'locate1',
      type: 'mapCountry',
      module: 'map',
      title: 'Locate a country',
      prompt: `Find ${m1.name} on the map and select it.`,
      correct: [m1.id],
      focus,
      hints: [`Its capital, ${m1.capital}, is at ${fmt(m1.capitalLat, m1.capitalLon)}.`],
      explanation: `${m1.name} — capital ${m1.capital}.`,
    },
    {
      ...base,
      id: 'coords',
      type: 'choice',
      title: 'Coordinates',
      prompt: `Which capital city lies at ${fmt(d.capitalLat, d.capitalLon)}?`,
      options: pickOptions(pool, d, seed + 'd').map((c) => ({ id: c.id, label: `${c.capital} (${c.name})` })),
      correct: [d.id],
      hints: ['Positive latitudes are north of the Equator; negative longitudes are west of Greenwich.'],
      explanation: `${d.capital}, ${d.name}, is at ${fmt(d.capitalLat, d.capitalLon)}.`,
    },
    {
      ...base,
      id: 'locate2',
      type: 'mapCountry',
      module: 'map',
      title: 'Locate a country',
      prompt: `Find ${m2.name} on the map and select it.`,
      correct: [m2.id],
      focus,
      hints: [`Look near ${fmt(m2.capitalLat, m2.capitalLon)}.`],
      explanation: `${m2.name} — capital ${m2.capital}.`,
    },
    {
      ...base,
      id: 'pin',
      type: 'mapPin',
      module: 'map',
      title: 'Pin a capital',
      prompt: `Drop a pin on ${e.capital}, capital of ${e.name} (within 400 km).`,
      target: { lat: e.capitalLat, lon: e.capitalLon },
      radiusKm: 400,
      focus,
      hints: [`${e.capital} is at about ${fmt(e.capitalLat, e.capitalLon)}.`],
      explanation: `${e.capital} is at ${fmt(e.capitalLat, e.capitalLon)}.`,
    },
  ];
  return tasks;
}
