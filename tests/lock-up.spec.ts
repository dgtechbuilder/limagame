import { expect, test } from '@playwright/test';
import { initialState, reducer, today, type GameState } from '../src/state';
import { tankOf } from '../src/water/model';
import { boot, type Win } from './helpers';
import { bestAgainst, exposure, lockRound, lockedTonight, securityOf, theftNight } from '../src/security/model';

/* The evening lock-up (Security › Lock up): a round of small jobs before dark. Each one cuts that night's chance for
   what it guards, on top of the measures bought, and is gone again the next farm day. A night with the whole round
   done is counted. */

// the farm's own day follows the calendar: dated today, a reducer action does not move it on
const day = today();

const game = (patch: Partial<GameState> = {}): GameState => ({
  ...initialState,
  onboarded: true,
  fs: { phase: 'done', at: 'first', opened: true },
  farmer: { name: 'Wanjiku', look: 0 },
  coins: 50_000,
  life: { day: 3, started: 2, date: day },
  tank: { ...tankOf(undefined), level: 4000, herd: { cows: 2, hens: 0 } },
  ...patch,
});

const chance = (s: GameState, t: string) => exposure(s, 0).find(x => x.target === t)!.chance;

test('the round lists only jobs that guard something tonight', () => {
  expect(lockRound(game()).map(r => r.id)).toEqual(['gate', 'tap']);
  const busy = game({ inventory: ['wheelbarrow'], security: { cash: 300 } });
  const ids = lockRound(busy).map(r => r.id);
  expect(ids).toContain('cash');
  expect(lockRound(game({ tank: { ...tankOf(undefined), level: 0, herd: { cows: 0, hens: 0 } } })).map(r => r.id)).toEqual([]);
});

test('a lock-up job cuts tonight’s chance, and the next day it has to be done again', () => {
  const s = game();
  const before = chance(s, 'cows');
  const locked = reducer(s, { type: 'securityLock', id: 'gate' });
  expect(lockedTonight(locked)).toEqual(['gate']);
  expect(chance(locked, 'cows')).toBeCloseTo(before * 0.7, 9);
  expect(exposure(locked, 0).find(x => x.target === 'cows')!.why).toContain('locked up for the night');
  // doing it twice changes nothing
  expect(reducer(locked, { type: 'securityLock', id: 'gate' })).toBe(locked);
  // next farm day: yesterday's lock-up no longer counts
  const tomorrow = { ...locked, life: { ...locked.life!, day: 4 } };
  expect(lockedTonight(tomorrow)).toEqual([]);
  expect(chance(tomorrow, 'cows')).toBeCloseTo(before, 9);
});

test('a job with nothing to guard tonight is not done', () => {
  const s = game();
  const r = reducer(s, { type: 'securityLock', id: 'cash' });
  expect(lockedTonight(r)).toEqual([]);
  expect(r.toast).toBeTruthy();
});

test('it adds to the measures bought, and the morning tip points to it when it was skipped', () => {
  const s = game({ security: { owned: ['fence'] } });
  const fenced = chance(s, 'cows');
  expect(chance(reducer(s, { type: 'securityLock', id: 'gate' }), 'cows')).toBeLessThan(fenced);
  expect(bestAgainst(s, 'cows')).toMatch(/^Walk the fence and shut the gate every evening/);
  expect(bestAgainst(reducer(s, { type: 'securityLock', id: 'gate' }), 'cows')).not.toMatch(/every evening/);
});

test('a night with the whole round done is counted', () => {
  let s = game();
  s = theftNight(s, 'a', 0, day).state;
  expect(securityOf(s.security).totals.lockedNights).toBe(0);
  s = reducer(s, { type: 'securityLock', id: 'gate' });
  s = theftNight(s, 'b', 0, day).state;
  expect(securityOf(s.security).totals.lockedNights).toBe(0);
  s = reducer(s, { type: 'securityLock', id: 'tap' });
  s = theftNight(s, 'c', 0, day).state;
  expect(securityOf(s.security).totals.lockedNights).toBe(1);
});

test('a game saved before the lock-up starts with nothing locked', () => {
  const old = { owned: ['dog'], totals: { nights: 4, thefts: 1, lost: 50, recovered: 0, paid: 0, spent: 500, safe: 2, bestSafe: 2 } } as unknown as GameState['security'];
  const sec = securityOf(old);
  expect(sec.lockup).toEqual({ day: 0, done: [] });
  expect(sec.totals.lockedNights).toBe(0);
});

test('the lock-up has its own page address', async () => {
  const { pathOf, routeTo } = await import('../src/route');
  expect(routeTo(game(), '#/security/lock-up')).toEqual([{ type: 'open', modal: { kind: 'security', tab: 'lockup' } }]);
  expect(pathOf(game({ modal: { kind: 'security', tab: 'lockup' } }))).toBe('/security/lock-up');
});

test('in the game: Security › Lock up lists tonight’s jobs, and each one is done with a tap', async ({ page }) => {
  await boot(page);
  await page.evaluate(() => {
    const L = (window as unknown as Win).__lima;
    L.jump({
      view: 'classic', viewPicked: true,
      coins: 20000,
      life: { day: 3, started: 2, date: new Date().toISOString().slice(0, 10) },
      tank: { level: 4000, herd: { cows: 2, hens: 0 } },
      modal: { kind: 'security', tab: 'lockup' },
    });
  });
  // the round's own line (the toast after each job is a status too, and says how many are left before dark)
  const status = page.locator('.lv-room[role="status"]');
  await expect(status).toContainText('0 of 2 done');
  await page.locator('[data-lock="gate"]').getByRole('button', { name: 'Do it' }).click();
  await expect(status).toContainText('1 of 2 done');
  await expect(page.locator('[data-lock="gate"]')).toContainText('Done');
  await page.locator('[data-lock="tap"]').getByRole('button', { name: 'Do it' }).click();
  await expect(page.getByText('All locked up for the night ✓')).toBeVisible();
});
