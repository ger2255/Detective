import type { Continent, Task } from '../../game/types';
import { seededShuffle } from '../../utils/geo-math';
import { continents, countries, type CountryInfo } from './geo-data';
import { L } from '../../i18n';

export const EXPLORER_POINTS_PER_TASK = 50;

function pickOptions(pool: CountryInfo[], answer: CountryInfo, seed: string, n = 4): CountryInfo[] {
  const others = seededShuffle(pool.filter((c) => c.id !== answer.id), seed).slice(0, n - 1);
  return seededShuffle([answer, ...others], seed + 'o');
}

const fmt = (lat: number, lon: number) =>
  `\u2066${Math.abs(lat).toFixed(2)}° ${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lon).toFixed(2)}° ${lon >= 0 ? 'E' : 'W'}\u2069`;

/** Build a six-question field mission for a continent. `seed` varies the questions between plays. */
export function buildExplorerMission(continent: Continent, seed: string): Task[] {
  const pool = countries().filter((c) => c.continent === continent);
  const focus = continents().find((c) => c.id === continent)!.focus;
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
      title: L('נקודת ציון', 'Landmark'),
      prompt: L(`באיזו מדינה נמצא האתר ${a.landmark}?`, `In which country would you find ${a.landmark}?`),
      options: pickOptions(pool, a, seed + 'a').map((c) => ({ id: c.id, label: c.name })),
      correct: [a.id],
      hints: [a.fact.replace(a.landmark, '███')],
      explanation: L(`${a.landmark} נמצא ב${a.name}. ${a.fact}`, `${a.landmark} is in ${a.name}. ${a.fact}`),
    },
    {
      ...base,
      id: 'capital',
      type: 'choice',
      title: L('עיר בירה', 'Capital city'),
      prompt: L(`מהי עיר הבירה של ${b.name}?`, `What is the capital of ${b.name}?`),
      options: pickOptions(pool, b, seed + 'b').map((c) => ({ id: c.id, label: c.capital })),
      correct: [b.id],
      hints: [L(`הקואורדינטות שלה הן בערך ${fmt(b.capitalLat, b.capitalLon)}.`, `Its coordinates are about ${fmt(b.capitalLat, b.capitalLon)}.`)],
      explanation: L(`${b.capital} היא עיר הבירה של ${b.name}.`, `${b.capital} is the capital of ${b.name}.`),
    },
    {
      ...base,
      id: 'locate1',
      type: 'mapCountry',
      module: 'map',
      title: L('איתור מדינה', 'Locate a country'),
      prompt: L(`מצאו את ${m1.name} במפה ובחרו בה.`, `Find ${m1.name} on the map and select it.`),
      correct: [m1.id],
      focus,
      hints: [L(`עיר הבירה שלה, ${m1.capital}, נמצאת ב-${fmt(m1.capitalLat, m1.capitalLon)}.`, `Its capital, ${m1.capital}, is at ${fmt(m1.capitalLat, m1.capitalLon)}.`)],
      explanation: L(`${m1.name}: עיר הבירה ${m1.capital}.`, `${m1.name} — capital ${m1.capital}.`),
    },
    {
      ...base,
      id: 'coords',
      type: 'choice',
      title: L('קואורדינטות', 'Coordinates'),
      prompt: L(`איזו עיר בירה נמצאת ב-${fmt(d.capitalLat, d.capitalLon)}?`, `Which capital city lies at ${fmt(d.capitalLat, d.capitalLon)}?`),
      options: pickOptions(pool, d, seed + 'd').map((c) => ({ id: c.id, label: `${c.capital} (${c.name})` })),
      correct: [d.id],
      hints: [L('N פירושו צפונית לקו המשווה ו-S דרומית לו; W פירושו מערבית לגריניץ׳ ו-E מזרחית לו.', 'Positive latitudes are north of the Equator; negative longitudes are west of Greenwich.')],
      explanation: L(`${d.capital} (${d.name}) נמצאת ב-${fmt(d.capitalLat, d.capitalLon)}.`, `${d.capital}, ${d.name}, is at ${fmt(d.capitalLat, d.capitalLon)}.`),
    },
    {
      ...base,
      id: 'locate2',
      type: 'mapCountry',
      module: 'map',
      title: L('איתור מדינה', 'Locate a country'),
      prompt: L(`מצאו את ${m2.name} במפה ובחרו בה.`, `Find ${m2.name} on the map and select it.`),
      correct: [m2.id],
      focus,
      hints: [L(`חפשו בסביבת ${fmt(m2.capitalLat, m2.capitalLon)}.`, `Look near ${fmt(m2.capitalLat, m2.capitalLon)}.`)],
      explanation: L(`${m2.name}: עיר הבירה ${m2.capital}.`, `${m2.name} — capital ${m2.capital}.`),
    },
    {
      ...base,
      id: 'pin',
      type: 'mapPin',
      module: 'map',
      title: L('נעיצת סיכה בבירה', 'Pin a capital'),
      prompt: L(`נעצו סיכה ב${e.capital}, עיר הבירה של ${e.name} (ברדיוס של עד 400 ק״מ).`, `Drop a pin on ${e.capital}, capital of ${e.name} (within 400 km).`),
      target: { lat: e.capitalLat, lon: e.capitalLon },
      radiusKm: 400,
      focus,
      hints: [L(`${e.capital} נמצאת בערך ב-${fmt(e.capitalLat, e.capitalLon)}.`, `${e.capital} is at about ${fmt(e.capitalLat, e.capitalLon)}.`)],
      explanation: L(`${e.capital} נמצאת ב-${fmt(e.capitalLat, e.capitalLon)}.`, `${e.capital} is at ${fmt(e.capitalLat, e.capitalLon)}.`),
    },
  ];
  return tasks;
}
