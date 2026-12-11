import { expect, test } from '@playwright/test';
import { initialState, reducer, today, type GameState } from '../src/state';
import { tankOf } from '../src/water/model';
import { alertTonight, exposure, lockRound } from '../src/security/model';
import { ALERT_ABOUT, WATCH_ALERT, measureOf } from '../src/security/config';

/* The community watch's warning: some evenings a gang is about in the area, after one kind of thing. That night it is
   likelier to be taken from every farm; a member of the watch is told, and the watch patrols, which cuts the risk by
   the watch's own share a second time. The warning is seeded by the farmer and the day, so the morning's warning is
   the night the thieves come. */

const date = today();

const game = (day: number, patch: Partial<GameState> = {}): GameState => ({
  ...initialState,
  onboarded: true,
  fs: { phase: 'done', at: 'first', opened: true },
  farmer: { name: 'Wanjiku', look: 0 },
  coins: 50_000,
  life: { day, started: 2, date },
  tank: { ...tankOf(undefined), level: 4000, herd: { cows: 2, hens: 6 } },
  inventory: ['wheelbarrow'],
  security: { cash: 300 },
  ...patch,
});

/** The first farm day from 3 on with a warning about this target, for Wanjiku. */
const dayWarnedOf = (target: string) => {
  for (let d = WATCH_ALERT.fromDay; d < 2000; d++) if (alertTonight(game(d)) === target) return d;
  throw new Error(`no warning about ${target}`);
};
const quietDay = () => {
  for (let d = WATCH_ALERT.fromDay; d < 2000; d++) if (alertTonight(game(d)) === null) return d;
  throw new Error('no quiet day');
};
const row = (s: GameState, t: string) => exposure(s, 0).find(x => x.target === t)!;

test('warnings come on about one evening in five, from day 3, and are the same for the same farmer and day', () => {
  expect(alertTonight(game(1))).toBeNull();
  expect(alertTonight(game(2))).toBeNull();
  const days = Array.from({ length: 1000 }, (_, i) => alertTonight(game(i + 3)));
  const warned = days.filter(Boolean).length / days.length;
  expect(warned).toBeGreaterThan(0.15);
  expect(warned).toBeLessThan(0.25);
  // every kind of warning comes up, and only kinds the neighbours can hear of
  expect(new Set(days.filter(Boolean))).toEqual(new Set(Object.keys(ALERT_ABOUT)));
  expect(alertTonight(game(57))).toBe(alertTonight(game(57)));
  // another farmer has other nights
  const other = Array.from({ length: 200 }, (_, i) => alertTonight(game(i + 3, { farmer: { name: 'Otieno', look: 0 } })));
  expect(other).not.toEqual(days.slice(0, 200));
});

test('a warned night is likelier for everyone, and the watch patrols for its members', () => {
  const d = dayWarnedOf('cows');
  const q = quietDay();
  const plain = row(game(q), 'cows');
  const warned = row(game(d), 'cows');
  expect(warned.base).toBeCloseTo(plain.base * WATCH_ALERT.rise, 9);
  expect(warned.chance).toBeCloseTo(plain.chance * WATCH_ALERT.rise, 9);
  expect(warned.why).toContain('cattle thieves about in the area tonight');
  // only what the gang is after: the hens that night are as on any other
  expect(row(game(d), 'hens').chance).toBeCloseTo(row(game(q), 'hens').chance, 9);

  const member = { security: { cash: 300, owned: ['watch' as const] } };
  const cut = measureOf('watch').cut.cows!;
  const memberQuiet = row(game(q, member), 'cows');
  const memberWarned = row(game(d, member), 'cows');
  expect(memberQuiet.chance).toBeCloseTo(plain.chance * (1 - cut), 9);
  expect(memberWarned.chance).toBeCloseTo(plain.chance * WATCH_ALERT.rise * (1 - cut) * (1 - cut), 9);
  expect(memberWarned.why).toContain('the community watch is out on patrol');
  // in the watch, a warned night ends up safer than a quiet night outside it
  expect(memberWarned.chance).toBeLessThan(plain.chance);
});

test('the lock-up round points to the job against what the watch warned of', () => {
  const d = dayWarnedOf('tools');
  const rows = lockRound(game(d));
  expect(rows.find(r => r.id === 'shed')!.warned).toBe(true);
  expect(rows.find(r => r.id === 'tap')!.warned).toBe(false);
  // locking the shed that night still cuts the risk as it always does
  const s = game(d);
  const locked = reducer(s, { type: 'securityLock', id: 'shed' });
  expect(row(locked, 'tools').chance).toBeCloseTo(row(s, 'tools').chance * 0.6, 9);
  const q = quietDay();
  expect(lockRound(game(q)).every(r => !r.warned)).toBe(true);
  // hens: the coop is the job
  const h = dayWarnedOf('hens');
  const withCoop = game(h, { life: { day: h, started: 2, date, coop: 'basic' } });
  const coop = lockRound(withCoop).find(r => r.id === 'coop');
  expect(coop!.warned).toBe(true);
});
