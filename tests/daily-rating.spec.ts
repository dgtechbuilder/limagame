import { expect, test } from '@playwright/test';
import { initialState, reducer, type GameState } from '../src/state';
import { payClock } from '../src/climate/track';
import { achClock } from '../src/achievements/track';
import { localDay } from '../src/achievements/model';
import { dayFootprint, todayRating } from '../src/climate/land';
import { DAY_MAX, ZERO, dayRating } from '../src/climate/model';
import { TRIAL_SAMPLES } from '../src/trials/samples';

/* The climate rating is a daily percentage, shown every day from day one: the day's carbon stored against emitted,
   the water drawn, the pollution, the soil and the food lost. Each day that ends keeps its rating. */

const today = localDay();
const tomorrow = localDay(new Date(Date.now() + 86_400_000));
let day = today;
payClock.today = () => day;
achClock.today = () => day;

const farm = (patch: Partial<GameState> = {}): GameState => ({
  ...initialState,
  onboarded: true,
  fs: { phase: 'done', at: 'first', opened: true },
  farmer: { name: 'Wanjiku', look: 0 },
  coins: 1000,
  ...patch,
});
const tick = (s: GameState) => reducer(s, { type: 'climateTick' });

test('day one has a rating, before any harvest', () => {
  day = today;
  const s = tick(farm({ view: 'classic', viewPicked: true, trial: TRIAL_SAMPLES.sixGrowing }));
  expect(s.climate.total.yieldKg).toBe(0);
  const r = todayRating(s, day);
  expect(r.score).toBeGreaterThan(0);
  expect(r.score).toBeLessThanOrEqual(100);
  // the forest stores far more than the cows and the kitchen give off
  expect(r.parts.carbon).toBeGreaterThan(DAY_MAX.carbon / 2);
});

test('each part moves the day’s percentage the right way', () => {
  const base = dayRating({ ...ZERO, stored: 80, co2: 20, water: 500 });
  expect(base.score).toBe(Math.round(40 * 0.8 + 20 + 15 + 7.5 + 10));
  expect(dayRating({ ...ZERO, stored: 80, co2: 20, water: 500, pollution: 4 }).score).toBe(base.score - 20);
  expect(dayRating({ ...ZERO, stored: 80, co2: 20, water: 3000 }).score).toBeLessThan(base.score);
  expect(dayRating({ ...ZERO, stored: 80, co2: 20, water: 500, soil: 1 }).score).toBeGreaterThan(base.score);
  expect(dayRating({ ...ZERO, stored: 80, co2: 20, water: 500, yieldKg: 75, foodLoss: 25 }).score).toBe(base.score - 10);
});

test('today’s work counts in today’s rating, and the day that ends keeps its rating', () => {
  day = today;
  let s = tick(farm({ view: 'classic', viewPicked: true, trial: TRIAL_SAMPLES.sixGrowing }));
  const before = dayFootprint(s, day);
  s = reducer(s, { type: 'task', step: 'landprep', id: 'lp-manure', price: 40, name: 'Organic Manure' });
  expect(dayFootprint(s, day).stored).toBeGreaterThan(before.stored);
  const score = todayRating(s, day).score;

  day = tomorrow;
  s = tick(s);
  expect(s.climate.daily?.[0]).toMatchObject({ date: today, score });
  // a new day: yesterday's work is not in it
  expect(dayFootprint(s, day).stored).toBeCloseTo(before.stored, 6);
});
