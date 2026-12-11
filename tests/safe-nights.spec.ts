import { expect, test } from '@playwright/test';
import { initialState, type GameState } from '../src/state';
import { payClock } from '../src/climate/track';
import { achClock, viewOf } from '../src/achievements/track';
import { ACHIEVEMENTS, initialAch } from '../src/achievements/model';
import { securityOf, theftNight } from '../src/security/model';

/* Safe nights: each night with nothing lost to thieves or predators adds one to a run; a loss starts it again. The
   longest run is kept, shown on the Security page and counted by the "Safe nights" badges. */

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

const lossy = (s: GameState, seed: string) => theftNight(s, seed, 0, day).events.some(e => e.kind === 'theft' || e.kind === 'predator');

test('a night with nothing lost adds to the run; a loss starts it again, and the best run is kept', () => {
  const s = game();
  const seeds = Array.from({ length: 400 }, (_, i) => `n:${i}`);
  const safe = seeds.filter(x => !lossy(s, x));
  const bad = seeds.find(x => lossy(s, x))!;
  expect(safe.length).toBeGreaterThan(3);
  expect(bad).toBeTruthy();

  let x = s;
  for (const seed of safe.slice(0, 3)) x = theftNight(x, seed, 0, day).state;
  expect(securityOf(x.security).totals.safe).toBe(3);
  expect(securityOf(x.security).totals.bestSafe).toBe(3);

  x = theftNight(x, bad, 0, day).state;
  expect(securityOf(x.security).totals.safe).toBe(0);
  expect(securityOf(x.security).totals.bestSafe).toBe(3);

  x = theftNight(x, safe[3], 0, day).state;
  expect(securityOf(x.security).totals.safe).toBe(1);
  expect(securityOf(x.security).totals.bestSafe).toBe(3);
});

test('a game saved before safe nights were counted starts its run at nought', () => {
  const old = { totals: { nights: 9, thefts: 2, lost: 300, recovered: 0, paid: 0, spent: 0 } } as unknown as GameState['security'];
  const t = securityOf(old).totals;
  expect(t.safe).toBe(0);
  expect(t.bestSafe).toBe(0);
  expect(t.nights).toBe(9);
});

test('the Safe nights badges read the longest run', () => {
  const s = game({ security: { totals: { nights: 12, thefts: 0, lost: 0, recovered: 0, paid: 0, spent: 0, safe: 4, bestSafe: 11 } } });
  const v = viewOf(s, initialAch, day);
  expect(v.safeNights).toBe(11);
  const badges = ACHIEVEMENTS.filter(a => a.id.startsWith('safe-'));
  expect(badges.map(b => [b.id, b.need])).toEqual([
    ['safe-bronze', 3],
    ['safe-silver', 10],
    ['safe-gold', 30],
  ]);
  expect(badges.filter(b => b.value(v) >= b.need).map(b => b.id)).toEqual(['safe-bronze', 'safe-silver']);
});
