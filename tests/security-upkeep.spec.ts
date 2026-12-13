import { expect, test } from '@playwright/test';
import { initialState, reducer, type GameState } from '../src/state';
import { payClock } from '../src/climate/track';
import { achClock } from '../src/achievements/track';
import { UPKEEP, measureOf } from '../src/security/config';
import { bestAgainst, cutFor, exposure, securityOf, theftNight, upkeepIn, weeklyCost, wornMeasures } from '../src/security/model';

/* Upkeep: the fence, the security light and the dog need looking after each week. Unpaid, the measure runs down and
   guards half as well until the upkeep is paid, each night after or from the Security page. */

const day = '2026-11-15';
payClock.today = () => day;
achClock.today = () => day;

const game = (patch: Partial<GameState> = {}): GameState => ({
  ...initialState,
  onboarded: true,
  fs: { phase: 'done', at: 'first', opened: true },
  farmer: { name: 'Wanjiku', look: 0 },
  coins: 50_000,
  life: { day: 2, started: 2, date: day },
  ...patch,
});

/** Run n nights in a row, the money left as it is. */
function nights(s: GameState, n: number) {
  const events: string[] = [];
  let paid = 0;
  for (let i = 0; i < n; i++) {
    const r = theftNight(s, `upkeep:${i}`, 0, day);
    s = r.state;
    paid += r.paid;
    events.push(...r.events.map(e => e.text));
  }
  return { s, events, paid };
}

test('the fence, the light and the dog have a weekly upkeep; the rest do not', () => {
  expect(measureOf('fence').weekly).toBeGreaterThan(0);
  expect(measureOf('light').weekly).toBeGreaterThan(0);
  expect(measureOf('dog').weekly).toBeGreaterThan(0);
  for (const id of ['watch', 'locks', 'watchman', 'mpesa', 'taplock', 'tags', 'gps'] as const) expect(measureOf(id).weekly).toBeUndefined();
  expect(weeklyCost(game({ security: { owned: ['fence', 'dog', 'locks'] } }))).toBe(measureOf('fence').weekly! + measureOf('dog').weekly!);
});

test('buying the fence sets its first upkeep a week away, and it is paid when it falls due', () => {
  // day 10: every measure is open to buy (src/unlock)
  const bought = reducer(game({ life: { day: 10, started: 2, date: day } }), { type: 'securityBuy', id: 'fence' });
  expect(securityOf(bought.security).owned).toEqual(['fence']);
  expect(upkeepIn(bought, 'fence')).toBe(UPKEEP.every);
  const before = bought.coins;
  const a = nights(bought, UPKEEP.every - 1);
  expect(a.s.coins).toBe(before);
  const b = nights(a.s, 1);
  expect(b.paid).toBe(measureOf('fence').weekly);
  expect(securityOf(b.s.security).worn).toEqual([]);
  expect(upkeepIn(b.s, 'fence')).toBe(UPKEEP.every);
});

test('an upkeep that cannot be paid runs the fence down: half its cut, a note in the morning and on the risks', () => {
  const s = game({ coins: 0, security: { owned: ['fence'], upkeep: { fence: 1 } } });
  const r = nights(s, 1);
  expect(securityOf(r.s.security).worn).toEqual(['fence']);
  expect(r.events.some(t => /no money for the upkeep of the fence/.test(t))).toBe(true);
  expect(wornMeasures(r.s)).toEqual(['fence']);
  expect(cutFor('cows', ['fence'], ['fence'])).toBeCloseTo(measureOf('fence').cut.cows! * UPKEEP.worn);
  const cows = game({ coins: 0, tank: { herd: { cows: 2, hens: 0 } } as GameState['tank'] });
  const full = exposure({ ...cows, security: { owned: ['fence'] } }, 0).find(x => x.target === 'cows')!;
  const runDown = exposure({ ...cows, security: { owned: ['fence'], worn: ['fence'] } }, 0).find(x => x.target === 'cows')!;
  expect(runDown.chance).toBeGreaterThan(full.chance);
  expect(runDown.why.join(' ')).toMatch(/the fence is run down/);
  expect(bestAgainst({ ...cows, security: { owned: ['fence'], worn: ['fence'] } }, 'cows')).toMatch(/Pay the upkeep of the fence/);
  // told once, not every night it stays unpaid
  const again = nights(r.s, 2);
  expect(again.events.filter(t => /upkeep of the fence/.test(t))).toHaveLength(0);
});

test('a run-down fence is mended when the money comes: the next night, or at once from the Security page', () => {
  const worn = game({ coins: 0, security: { owned: ['fence'], worn: ['fence'], upkeep: { fence: 1 } } });
  const next = nights({ ...worn, coins: 1000 }, 1);
  expect(securityOf(next.s.security).worn).toEqual([]);
  expect(next.events.some(t => /upkeep of the fence is paid/.test(t))).toBe(true);
  const short = reducer(worn, { type: 'securityUpkeep', id: 'fence' });
  expect(securityOf(short.security).worn).toEqual(['fence']);
  const paid = reducer({ ...worn, coins: 1000 }, { type: 'securityUpkeep', id: 'fence' });
  expect(securityOf(paid.security).worn).toEqual([]);
  expect(paid.coins).toBe(1000 - measureOf('fence').weekly!);
});

test('a save from before upkeep is not charged at once: the first upkeep comes a week later', () => {
  const old = game({ security: { owned: ['fence', 'light', 'dog'] } });
  const first = nights(old, 1);
  expect(first.paid).toBe(measureOf('dog').nightly);
  expect(upkeepIn(first.s, 'fence')).toBe(UPKEEP.every);
});
