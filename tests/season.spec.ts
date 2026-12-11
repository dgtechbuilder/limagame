import { expect, test } from '@playwright/test';
import { initialState, reducer, type Action, type GameState } from '../src/state';
import { payClock } from '../src/climate/track';
import { achClock } from '../src/achievements/track';
import { CHECK_DAYS, STARTERS, currentDay, type StarterCrop } from '../src/trials/model';
import { dayNumber } from '../src/rounds/farms';
import { COUNTRY_PLACE, setPlace } from '../src/region/model';
import { FULL } from '../src/world/field';
import { lifeOf } from '../src/livestock/model';
import { fishOf } from '../src/fish/model';
import { COOPS, ISSUES, PREVENT, SHEDS } from '../src/livestock/config';
import { LOAD_IDS, POWER_STEPS } from '../src/power/config';
import type { CareId } from '../src/livestock/config';
import type { FishCareId, FishTaskId } from '../src/fish/model';

/* A whole season, played through the reducer the way a player plays it on the 3D farm: a new farmer picks a starter
   plant, plants the first two farms, looks after the animals and the fish pond every day, sells at the stall, sleeps
   the nights, harvests, then plans and grows all six farms for a second and a third cycle. After every action the
   whole game state is checked: no number may be NaN or infinite, and no count of money, animals, fish or food may go
   below zero. It is played for every country the game knows (each has its own crops, greens, breeds and fish) and
   every starter plant. Nights are seeded, so a failure here replays the same way. */

let day = '2026-12-01';
payClock.today = () => day;
achClock.today = () => day;
const nextDate = () => {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  day = d.toISOString().slice(0, 10);
};

/** Every number in the state that is NaN or infinite, and every count that went below zero, by its path. */
function problems(x: unknown, path = 's', out: string[] = []): string[] {
  if (typeof x === 'number') {
    if (!Number.isFinite(x)) out.push(`${path} = ${x}`);
    return out;
  }
  if (Array.isArray(x)) x.forEach((v, i) => problems(v, `${path}[${i}]`, out));
  else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) problems(v, `${path}.${k}`, out);
  return out;
}

function negatives(s: GameState): string[] {
  const out: string[] = [];
  if (s.coins < -0.5) out.push(`coins = ${s.coins}`);
  const herd = s.tank?.herd;
  if (herd) for (const [k, v] of Object.entries(herd)) if (typeof v === 'number' && v < 0) out.push(`herd.${k} = ${v}`);
  const f = fishOf(s.fish);
  if (f.fish < 0) out.push(`fish.fish = ${f.fish}`);
  const store = (s.produce as { store?: Record<string, unknown> } | undefined)?.store;
  if (store) for (const [k, v] of Object.entries(store)) {
    const kg = typeof v === 'number' ? v : Array.isArray(v) ? v.reduce((n: number, b: { kg?: number }) => n + (b?.kg ?? 0), 0) : 0;
    if (kg < -1e-6) out.push(`produce.store.${k} = ${kg}`);
  }
  return out;
}

type Play = { s: GameState; log: string[]; found: Set<string>; seen: Set<string> };

/** More of the farm worked each day, after the chores (the busy farmer below). */
let extraDay: ((p: Play) => void) | null = null;

function act(p: Play, a: Action) {
  let next: GameState;
  try {
    next = reducer(p.s, a);
  } catch (e) {
    p.found.add(`${a.type} threw: ${(e as Error).message}`);
    return;
  }
  // each broken number once, at the action that first broke it
  for (const q of [...problems(next), ...negatives(next)]) {
    const where = q.replace(/\[\d+\]/g, '[]').split(' = ')[0];
    if (!p.seen.has(where)) {
      p.seen.add(where);
      p.found.add(`after ${a.type}${'id' in a ? ` ${a.id}` : ''}: ${q.replace(/\[\d+\]/g, '[]')}`);
    }
  }
  // an animal lost in the night is always told in the morning's report: none goes missing without a word
  const h0 = p.s.tank?.herd, h1 = next.tank?.herd;
  const lost = (h0?.cows ?? 0) - (h1?.cows ?? 0) + (h0?.hens ?? 0) - (h1?.hens ?? 0);
  if (a.type !== 'herdBuy' && h0 && lost > 0) {
    const r0 = (p.s.security as { reports?: unknown[] } | undefined)?.reports?.[0];
    const r1 = (next.security as { reports?: { events: unknown[] }[] } | undefined)?.reports?.[0];
    if (!r1 || r1 === r0 || !r1.events.length) p.found.add(`after ${a.type}: ${lost} animals gone with no night report`);
  }
  p.s = next;
}

const CARE: CareId[] = ['cowFeed', 'cowWater', 'milk', 'pen', 'henFeed', 'henWater', 'eggs', 'coopClean', 'closeCoop'];
const FISH_SETUP: FishTaskId[] = ['drain', 'lime', 'fill', 'screen', 'buy', 'float', 'release', 'dawn'];
const FISH_CARE: FishCareId[] = ['feedAm', 'feedPm', 'water', 'net'];

/** A day's chores on the farm: the animals, the pond, the stall, the jobs waiting by hand. */
function chores(p: Play) {
  for (const id of CARE) act(p, { type: 'animalCare', id });
  for (const id of FISH_CARE) act(p, { type: 'fishCare', id });
  act(p, { type: 'fishNet' });
  act(p, { type: 'animalLarder' });
  act(p, { type: 'tidyDay' });
  // whatever the store holds goes to the stall
  const store = (p.s.produce as { store?: Record<string, unknown> } | undefined)?.store ?? {};
  const items: Record<string, number> = {};
  for (const [k, v] of Object.entries(store)) {
    const kg = typeof v === 'number' ? v : Array.isArray(v) ? v.reduce((n: number, b: { kg?: number }) => n + (b?.kg ?? 0), 0) : 0;
    if (kg > 0) items[k] = Math.min(kg, 5);
  }
  if (Object.keys(items).length) act(p, { type: 'produceSell', items });
  // jobs a page left for the walk and the work by hand: done
  for (const j of [...(p.s.jobs ?? [])]) act(p, { type: 'jobDone', id: j.id });
  extraDay?.(p);
  act(p, { type: 'close' });
  act(p, { type: 'home' });
}

/** The six farms' work by hand for a cycle: dug, sown, fed, every check read right, then harvested. */
function growCycle(p: Play) {
  const t0 = p.s.trial!;
  for (let farm = 0; farm < t0.plans.length; farm++) for (const job of ['clear', 'prep', 'sow', 'setupFeed']) act(p, { type: 'fieldMark', farm, job, bits: FULL });
  for (let d = 1; d <= CHECK_DAYS + 1 && p.s.trial?.phase === 'growing'; d++) {
    const t = p.s.trial!;
    const today = currentDay(t, dayNumber());
    if (today > CHECK_DAYS) break;
    t.plans.forEach((_, farm) => act(p, { type: 'trialCheck', farm, day: today, right: true, tries: 1 }));
    chores(p);
    act(p, { type: 'trialNextDay' });
    // the new farm day's chores before the phone goes down, so the real night that follows is a cared one too
    chores(p);
    nextDate();
    act(p, { type: 'climateTick' });
    act(p, { type: 'dismissSuccess' });
  }
  for (let farm = 0; farm < p.s.trial!.plans.length; farm++) act(p, { type: 'fieldMark', farm, job: 'harvest', bits: FULL });
  act(p, { type: 'trialHarvest' });
}

function season(country: string, starter: StarterCrop): Play {
  day = '2026-12-01';
  setPlace(country);
  const fresh: GameState = {
    ...initialState,
    onboarded: true,
    farmer: { name: `Season ${country || 'US'} ${starter}`, look: 0 },
    fs: { phase: 'done', at: 'first', opened: true },
    starter: null,
    view: 'world',
    settings: { ...initialState.settings, country },
  };
  const p: Play = { s: fresh, log: [], found: new Set(), seen: new Set() };
  act(p, { type: 'climateTick' });
  // the first planting period, then the starter pick on walking into the farm
  act(p, { type: 'trialNew' });
  act(p, { type: 'starter', crop: starter });
  expect(p.s.starter).toBe(starter);
  expect(p.s.trial?.crops?.[0]).toBe(starter);
  // day 2: the animals come into the farmer's care; buy a few more and stock the pond
  nextDate();
  act(p, { type: 'climateTick' });
  act(p, { type: 'dismissSuccess' });
  act(p, { type: 'herdBuy', group: 'hens', n: 5 });
  act(p, { type: 'herdBuy', group: 'cows', n: 1 });
  for (const id of FISH_SETUP) act(p, { type: 'fishTask', id });
  act(p, { type: 'fishStock', n: 50 });
  growCycle(p);
  expect(p.s.trial?.phase).toBe('done');
  // second and third cycles: all six farms, planned and planted on the fast clock
  for (let c = 0; c < 2; c++) {
    // a full six-farm plan on the fast clock costs about $4,700; keep the season about the farm work, not the savings
    p.s = { ...p.s, coins: Math.max(p.s.coins, 2_000_000) };
    act(p, { type: 'trialNew' });
    act(p, { type: 'trialSuggest' });
    act(p, { type: 'trialPlant', clock: 'fast' });
    expect(p.s.trial?.phase, `cycle ${c + 2} planted (${p.s.toast?.text ?? ''})`).toBe('growing');
    growCycle(p);
    expect(p.s.trial?.phase).toBe('done');
  }
  return p;
}

const countries = ['', ...Object.keys(COUNTRY_PLACE)];

test('a whole season on every starter plant: no broken numbers anywhere', () => {
  const found = new Map<string, string[]>();
  for (const st of STARTERS) {
    const p = season('KE', st.id);
    expect(p.s.trialHistory.length).toBe(3);
    for (const f of p.found) found.set(f, [...(found.get(f) ?? []), st.id]);
  }
  expect([...found].map(([f, who]) => `${f} (${who.join(', ')})`)).toEqual([]);
});

test('a whole season in every country: no broken numbers anywhere', () => {
  const found = new Map<string, string[]>();
  for (const c of countries) {
    const p = season(c, 'maize');
    expect(p.s.trialHistory.length).toBe(3);
    for (const f of p.found) found.set(f, [...(found.get(f) ?? []), c || 'US']);
  }
  setPlace('');
  expect([...found].map(([f, who]) => `${f} (${who.slice(0, 6).join(', ')}${who.length > 6 ? ` +${who.length - 6}` : ''})`)).toEqual([]);
});

test('the animals and the pond live through the season, every loss told', () => {
  const p = season('KE', 'maize');
  // a night for every farm day and every calendar day: the animals' days kept going with the farms
  expect(lifeOf(p.s.life).day).toBeGreaterThan(20);
  expect((p.s.security as { reports?: unknown[] }).reports?.length ?? 0).toBeGreaterThan(5);
  expect([...p.found]).toEqual([]);
});

test('a pond netted empty for the farm gate: no pellets bought for it, and the count never drops below zero', () => {
  day = '2026-12-01';
  setPlace('KE');
  let s: GameState = {
    ...initialState,
    onboarded: true,
    farmer: { name: 'Empty pond', look: 0 },
    fs: { phase: 'done', at: 'first', opened: true },
    starter: 'maize',
    view: 'world',
    settings: { ...initialState.settings, country: 'KE' },
  };
  s = reducer(s, { type: 'climateTick' });
  s = reducer(s, { type: 'trialNew' });
  nextDate();
  s = reducer(s, { type: 'climateTick' });
  for (const id of FISH_SETUP) s = reducer(s, { type: 'fishTask', id });
  s = reducer(s, { type: 'fishStock', n: 50 });
  expect(fishOf(s.fish).fish).toBeGreaterThan(0);
  // every fish netted and sold at the farm gate: the pond is stocked, but empty
  s = { ...s, fish: { ...fishOf(s.fish), fish: 0 } };
  const coins = s.coins;
  s = reducer(s, { type: 'fishCare', id: 'feedAm' });
  expect(s.coins).toBe(coins);
  expect(s.toast?.text).toContain('empty');
  // nights with no water check: nothing left to lose
  for (let i = 0; i < 4; i++) {
    nextDate();
    s = reducer(s, { type: 'climateTick' });
    expect(fishOf(s.fish).fish).toBe(0);
  }
  setPlace('');
});

/** A small seeded random: the busy farmer's choices replay the same way. */
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = <T,>(r: () => number, xs: readonly T[]) => xs[Math.floor(r() * xs.length)];

const SAPLINGS = ['faidherbia', 'moringa', 'melia', 'cordia', 'tamarind', 'marula', 'mahogany', 'buroak', 'walnut'] as const;
const PLANTS = ['croton', 'markhamia', 'acacia', 'baobab', 'sesbania', 'carissa', 'vernonia', 'napier', 'brachiaria', 'rhodes'] as const;
const DISHES = ['ugali-sukuma', 'githeri', 'bean-stew', 'beans-ugali', 'pepper-stew', 'kachumbari', 'strawberry-cup', 'juice', 'stuffed-capsicum', 'maize-bread'] as const;
const GH = ['tomatoes', 'capsicum', 'cucumber', 'strawberries', 'chillies'] as const;
const RECIPES = ['sauce', 'jam', 'chillisauce', 'pickles', 'flour'] as const;
const PRODUCE = ['maize', 'drybeans', 'sukuma', 'spinach', 'cabbage', 'yam', 'tomatoes', 'capsicum', 'cucumber', 'strawberries', 'chillies', 'sauce', 'jam', 'chillisauce', 'pickles', 'flour'] as const;
const STORAGE = ['floor', 'pallets', 'hermetic', 'crates', 'cooler', 'cold'] as const;
const MEASURES = ['fence', 'dog', 'watchman', 'locks', 'light', 'tags', 'watch', 'mpesa', 'taplock', 'gps'] as const;
const WATER_BUY = ['piped', 'transported', 'cart', 'borehole', 'bulk'] as const;
const FLEET = ['ridger', 'planter', 'spreader', 'harvester', 'large', 'combine'] as const;
const HUB = ['yard', 'train', 'learn', 'safety', 'service', 'repair', 'refuel', 'hire', 'drive'] as const;

/** A farmer who does a bit of everything each day: builds, treats, cooks, sells, saves, plants trees, runs the
    greenhouse and the storehouse, buys water and power, guards the farm. Chosen at random, seeded. */
function busy(r: () => number) {
  return (p: Play) => {
    const tries: (() => Action)[] = [
      () => ({ type: 'coopBuild', id: pick(r, COOPS).id }),
      () => ({ type: 'shedBuild', id: pick(r, SHEDS).id }),
      () => { const i = pick(r, ISSUES); return { type: 'animalFix', issue: i.id, fix: pick(r, i.fixes).id }; },
      () => ({ type: 'animalPrevent', id: pick(r, PREVENT).id }),
      () => ({ type: 'waterBuy', kind: pick(r, WATER_BUY) }),
      () => ({ type: 'securityBuy', id: pick(r, MEASURES) }),
      () => ({ type: 'securityHire', id: pick(r, MEASURES), on: r() < 0.6 }),
      () => ({ type: 'powerInstall', id: pick(r, POWER_STEPS).id, score: r() }),
      () => ({ type: 'powerLoad', id: pick(r, LOAD_IDS), on: r() < 0.6 }),
      () => ({ type: 'powerFuel', litres: Math.round(r() * 40) }),
      () => ({ type: 'restaurantCook', dish: pick(r, DISHES), plates: 1 + Math.floor(r() * 8) }),
      () => ({ type: 'shopMeal', dishes: [pick(r, DISHES)], discount: Math.floor(r() * 30), tip: Math.floor(r() * 50), name: 'Wanjiru' }),
      () => { const k = pick(r, PRODUCE); const n = Math.round(r() * 6); return { type: 'shopSell', given: { [k]: n }, asked: { [k]: n }, tip: 0, name: 'Otieno' }; },
      () => ({ type: 'ghPlant', bed: Math.floor(r() * 4), crop: pick(r, GH), score: r() }),
      () => ({ type: 'ghWater', bed: Math.floor(r() * 4) }),
      () => ({ type: 'ghHarvest', bed: Math.floor(r() * 4), score: r() }),
      () => ({ type: 'forestPlant', id: pick(r, SAPLINGS) }),
      () => ({ type: 'forestSell', id: pick(r, PLANTS), kind: r() < 0.5 ? 'crop' : 'fell' }),
      () => ({ type: 'forestKeep', id: pick(r, PLANTS) }),
      () => ({ type: 'storeMake', recipe: pick(r, RECIPES), batches: 1 + Math.floor(r() * 3), score: r() }),
      () => ({ type: 'storageSet', food: pick(r, PRODUCE), method: pick(r, STORAGE) }),
      () => ({ type: 'finDeposit', amount: Math.round(r() * 3000) }),
      () => ({ type: 'finWithdraw', amount: Math.round(r() * 3000) }),
      () => ({ type: 'finInvest', product: pick(r, ['mmf', 'tbill', 'shares'] as const), amount: Math.round(r() * 2000) }),
      () => ({ type: 'finSell', id: Math.floor(r() * 4) }),
      () => ({ type: 'bizBuy', item: pick(r, FLEET) }),
      () => ({ type: 'bizHireOut' }),
      () => ({ type: 'tractorHub', section: pick(r, HUB), score: r(), litres: Math.round(r() * 30) }),
      () => ({ type: 'achClaimAll' }),
      () => ({ type: 'kakumaGive', gift: 'cash' }),
      () => ({ type: 'herdBuy', group: pick(r, ['cows', 'hens'] as const), n: pick(r, [-1, 1, 2] as const) }),
      () => ({ type: 'fishStock', n: 10 + Math.floor(r() * 40) }),
    ];
    for (let i = 0; i < 12; i++) act(p, tries[Math.floor(r() * tries.length)]());
  };
}

test('a busy farmer who does a bit of everything every day: no broken numbers anywhere', () => {
  const found = new Map<string, number[]>();
  for (let seed = 1; seed <= 12; seed++) {
    extraDay = busy(rng(seed));
    try {
      const p = season(pick(rng(seed * 7), ['KE', 'UG', 'TZ', 'NG', 'GH', 'ZA', '']), pick(rng(seed * 13), STARTERS).id);
      for (const f of p.found) found.set(f, [...(found.get(f) ?? []), seed]);
    } finally {
      extraDay = null;
    }
  }
  setPlace('');
  expect([...found].map(([f, seeds]) => `${f} (seeds ${seeds.join(', ')})`)).toEqual([]);
});
