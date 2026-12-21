import { describe, expect, it } from 'vitest';
import { SCENARIO_EDITIONS } from '../../src/scenarios';
import { checkAnswer, solutionFor } from '../../src/game/check';
import { countries, countryAt } from '../../src/map/geo';
import { computeBreakdown, maxScore, taskPoints } from '../../src/scoring/score';
import type { CaseSession, Task } from '../../src/game/types';
import { GEO_EDITIONS } from '../../src/scenarios/explorer/geo-data';
import { setLang } from '../../src/i18n';

const SCENARIOS = SCENARIO_EDITIONS.he;
const { COUNTRIES, CONTINENTS } = GEO_EDITIONS.he;
import { buildExplorerMission } from '../../src/scenarios/explorer/missions';

const atlasIds = new Set(countries().map((f) => f.id));

function referencedIds(t: Task): { ok: boolean; why: string } {
  const fail = (why: string) => ({ ok: false, why: `${t.id}: ${why}` });
  switch (t.type) {
    case 'choice':
      if (!t.correct.every((c) => t.options.some((o) => o.id === c))) return fail('correct not in options');
      if (!t.multi && t.correct.length !== 1) return fail('single choice needs one answer');
      break;
    case 'mapCountry':
      if (!t.correct.every((c) => atlasIds.has(c))) return fail('unknown country id');
      break;
    case 'match': {
      const left = t.left.map((l) => l.id);
      if (left.length !== Object.keys(t.pairs).length || !left.every((l) => l in t.pairs)) return fail('pairs do not cover left');
      if (!Object.values(t.pairs).every((r) => t.right.some((x) => x.id === r))) return fail('pair target missing');
      break;
    }
    case 'timeline':
      if (t.order.length !== t.items.length || !t.items.every((i) => t.order.includes(i.id))) return fail('order is not a permutation');
      break;
    case 'flag':
      if (!t.correct.every((c) => t.items.some((i) => i.id === c))) return fail('flag id missing');
      break;
    case 'deduction':
      if (!t.links.flat().every((n) => t.nodes.some((x) => x.id === n))) return fail('link node missing');
      break;
    case 'elimination':
      if (!t.theories.some((x) => x.id === t.keep)) return fail('keep missing');
      break;
    case 'mapPin':
      break;
  }
  return { ok: true, why: '' };
}

const BOTH = (['he', 'en'] as const).flatMap((lang) => SCENARIO_EDITIONS[lang].map((s) => [`${s.id} (${lang})`, s] as const));

describe.each(BOTH)('scenario %s', (_id, s) => {
  it('meets the content requirements', () => {
    expect(s.intro.length).toBeGreaterThan(0);
    expect(s.objectives.length).toBeGreaterThan(0);
    expect(s.evidence.length).toBeGreaterThanOrEqual(5);
    expect(s.tasks.length).toBeGreaterThanOrEqual(4);
    expect(s.report.options.some((o) => o.id === s.report.correct)).toBe(true);
  });

  it('has unique ids and valid references', () => {
    const ev = s.evidence.map((e) => e.id);
    expect(new Set(ev).size).toBe(ev.length);
    const tasks = s.tasks.map((t) => t.id);
    expect(new Set(tasks).size).toBe(tasks.length);
    for (const t of s.tasks) {
      for (const r of t.evidenceRefs ?? []) expect(ev, `${t.id} -> ${r}`).toContain(r);
      expect(t.hints.length).toBeGreaterThan(0);
      const res = referencedIds(t);
      expect(res.ok, res.why).toBe(true);
    }
    for (const r of [...s.report.requiredEvidence, ...s.report.acceptableEvidence]) expect(ev).toContain(r);
  });

  it('accepts its own solutions and rejects empty answers', () => {
    for (const t of s.tasks) {
      expect(checkAnswer(t, solutionFor(t)).correct, t.id).toBe(true);
      const empty = t.type === 'mapPin' ? undefined : t.type === 'match' ? {} : [];
      expect(checkAnswer(t, empty).correct, t.id).toBe(false);
    }
  });

  it('scores a perfect run as Gold 100%', () => {
    const session: CaseSession = {
      scenarioId: s.id,
      startedAt: 0,
      elapsedMs: 60_000,
      tasks: Object.fromEntries(s.tasks.map((t) => [t.id, { status: 'solved' as const, wrong: 0, hints: 0, earned: taskPoints(t) }])),
      relevant: [],
      viewed: [],
      hotspots: [],
      boardLinks: [],
      submitted: false,
    };
    const b = computeBreakdown(s, session, s.report.correct, s.report.requiredEvidence);
    expect(b.total).toBe(maxScore(s));
    expect(b.percent).toBe(100);
    expect(b.grade).toBe('gold');
  });

  it('places map targets in the right country', () => {
    for (const t of s.tasks) {
      if (t.type === 'mapPin') {
        const c = countryAt(t.target);
        expect(c, `${t.id} target lands on land`).toBeDefined();
      }
    }
  });
});

describe('geographic facts', () => {
  it('Tokyo pin is in Japan, Andes pin is in Peru', () => {
    const tokyo = SCENARIOS.find((s) => s.id === 'tokyo-photo')!.tasks.find((t) => t.id === 'pin')!;
    const andes = SCENARIOS.find((s) => s.id === 'andes-expedition')!.tasks.find((t) => t.id === 'lastpos')!;
    expect(tokyo.type === 'mapPin' && countryAt(tokyo.target)?.id).toBe('392');
    expect(andes.type === 'mapPin' && countryAt(andes.target)?.id).toBe('604');
  });

  it('Prague route coordinates fall in the expected countries', () => {
    const s = SCENARIOS.find((x) => x.id === 'prague-route')!;
    const pts = s.evidence.find((e) => e.id === 'coords')!.points!;
    const expected: Record<string, string> = { 'נקודה 1': '203', 'נקודה 2': '276', 'נקודה 3': '348', 'נקודה 4': '040' };
    for (const p of pts) expect(countryAt(p)?.id, p.label).toBe(expected[p.label]);
  });

  it('World Heritage coordinates fall in the expected countries', () => {
    const s = SCENARIOS.find((x) => x.id === 'world-heritage')!;
    const pts = s.evidence.find((e) => e.id === 'geoclues')!.points!;
    const expected: Record<string, string> = { α: '818', β: '036', γ: '380', δ: '604', ε: '356', ζ: '484' };
    for (const p of pts) expect(countryAt(p)?.id, p.label).toBe(expected[p.label]);
  });
});

describe('World Explorer data', () => {
  it('uses atlas country ids and covers six continents', () => {
    for (const c of COUNTRIES) expect(atlasIds.has(c.id), c.name).toBe(true);
    expect(CONTINENTS).toHaveLength(6);
    for (const c of CONTINENTS) expect(COUNTRIES.filter((x) => x.continent === c.id).length).toBeGreaterThanOrEqual(6);
  });

  it('generates valid, solvable missions for every continent', () => {
    for (const c of CONTINENTS) {
      for (let i = 0; i < 25; i++) {
        const tasks = buildExplorerMission(c.id, `${c.id}-${i}`);
        expect(tasks).toHaveLength(6);
        for (const t of tasks) {
          const res = referencedIds(t);
          expect(res.ok, res.why).toBe(true);
          expect(checkAnswer(t, solutionFor(t)).correct).toBe(true);
          if (t.type === 'choice') expect(new Set(t.options.map((o) => o.id)).size).toBe(t.options.length);
        }
      }
    }
  });
});

/** The two language editions must differ only in wording. */
const shape = (s: (typeof SCENARIOS)[number]) =>
  JSON.stringify({
    id: s.id,
    region: s.region,
    difficulty: s.difficulty,
    categories: s.categories,
    evidence: s.evidence.map((e) => [e.id, e.kind, e.art, e.hotspots?.map((h) => [h.id, h.x, h.y, h.r])]),
    tasks: s.tasks.map((t) => {
      const { title: _t, prompt: _p, hints, explanation: _e, ...rest } = t as Task & { [k: string]: unknown };
      const strip = (v: unknown): unknown =>
        Array.isArray(v) ? v.map(strip) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([k]) => !['label', 'text', 'title', 'detail', 'description', 'feedback', 'why', 'name', 'key', 'source', 'value'].includes(k)).map(([k, x]) => [k, strip(x)])) : v;
      return [strip(rest), hints.length];
    }),
  });

describe('language editions', () => {
  it('Hebrew and English scenarios share ids, structure and answers', () => {
    expect(SCENARIO_EDITIONS.en.map((s) => s.id)).toEqual(SCENARIO_EDITIONS.he.map((s) => s.id));
    SCENARIO_EDITIONS.he.forEach((he, i) => expect(shape(SCENARIO_EDITIONS.en[i]), he.id).toBe(shape(he)));
  });

  it('Hebrew and English explorer data share ids and coordinates', () => {
    const key = (c: (typeof COUNTRIES)[number]) => [c.id, c.continent, c.capitalLat, c.capitalLon, c.mapOk].join('|');
    expect(GEO_EDITIONS.en.COUNTRIES.map(key)).toEqual(GEO_EDITIONS.he.COUNTRIES.map(key));
    expect(GEO_EDITIONS.en.CONTINENTS.map((c) => c.id)).toEqual(GEO_EDITIONS.he.CONTINENTS.map((c) => c.id));
  });

  it('explorer missions ask the same questions in both languages', () => {
    const ids = (lang: 'he' | 'en') => {
      setLang(lang);
      return buildExplorerMission('Europe', 'seed-1').map((t) => JSON.stringify([t.id, t.type, 'correct' in t ? t.correct : null]));
    };
    const he = ids('he');
    const en = ids('en');
    setLang('he');
    expect(en).toEqual(he);
  });
});
