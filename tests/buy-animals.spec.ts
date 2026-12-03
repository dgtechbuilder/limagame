import { expect, test } from '@playwright/test';
import { boot, optIn, state, type Win } from './helpers';
import { initialState, reducer, type GameState } from '../src/state';
import { tankOf } from '../src/water/model';
import { LIFE } from '../src/livestock/config';
import { toBuyOf } from '../src/livestock/buy';
import { FISH, fishOf } from '../src/fish/model';

/* Buying the animals at their enclosures (src/livestock/buy.ts): a new game walks onto the farm after the harvest
   review with an empty cow pen and coop, the farmer buys the animals at each one, and they drop in. */

const mid = (): GameState => ({ ...initialState, onboarded: true, farmer: { name: 'Wanjiku', look: 0 }, fs: { phase: 'review2', at: 'first', opened: true }, coins: 30_000 });

test('walking onto the farm after the harvest review empties the pen, coop and pond; buying stocks each one', () => {
  // before: the borrowed starting herd of the story
  expect(tankOf(mid().tank).herd).toEqual({ cows: 2, hens: 4 });
  let s = reducer(mid(), { type: 'fs', phase: 'done' });
  expect(tankOf(s.tank).herd).toEqual({ cows: 0, hens: 0 });
  expect(toBuyOf(s.tank)).toEqual(['cows', 'hens', 'fish']);
  expect(fishOf(s.fish).stocked).toBeNull();
  // never given the old free cows on the next load
  expect(tankOf(s.tank).cowsGiven).toBe(true);
  // a second 'done' (the session ending twice) does not empty a stocked farm
  s = reducer(s, { type: 'herdBuy', group: 'cows', n: 2 });
  expect(tankOf(s.tank).herd.cows).toBe(2);
  expect(s.coins).toBe(30_000 - 2 * LIFE.price.cow);
  expect(toBuyOf(s.tank)).toEqual(['hens', 'fish']);
  s = reducer(s, { type: 'fs', phase: 'done' });
  expect(tankOf(s.tank).herd.cows).toBe(2);
  s = reducer(s, { type: 'herdBuy', group: 'hens', n: 4 });
  expect(tankOf(s.tank).herd).toEqual({ cows: 2, hens: 4 });
  expect(toBuyOf(s.tank)).toEqual(['fish']);
  s = reducer(s, { type: 'fishStock', n: FISH.stock });
  expect(fishOf(s.fish).fish).toBe(FISH.stock);
  expect(toBuyOf(s.tank)).toEqual([]);
});

test('a farm already playing keeps its animals and has nothing to buy', () => {
  const s = { ...initialState, onboarded: true, fs: { phase: 'done' as const, at: 'first' as const, opened: true }, tank: { herd: { cows: 3, hens: 9 } } };
  expect(tankOf(s.tank).herd).toEqual({ cows: 3, hens: 9 });
  expect(toBuyOf(s.tank)).toEqual([]);
});

test('on the farm: walk to the empty pen, coop and pond, buy the animals there, and watch them come in', async ({ page }) => {
  await boot(page);
  await page.evaluate(() => {
    const l = (window as unknown as Win).__lima;
    l.jump({ view: 'world', coins: 80_000, tank: { herd: { cows: 0, hens: 0 }, toBuy: ['cows', 'hens', 'fish'], cowsGiven: true } });
  });
  await page.waitForFunction(() => !!(window as unknown as Win).__limaWorld);
  await page.evaluate(() => ((window as unknown as Win).__limaWorld!.speedScale = 4));
  const world = () => page.evaluate(() => (window as unknown as { __limaWorld: { arriving: () => number } }).__limaWorld.arriving());
  const label: Record<string, [string, string, string]> = { cows: ['Buy cows', 'Empty pen', '2 cows'], hens: ['Buy hens', 'Empty coop', '4 hens'], fish: ['Buy fish', 'Empty pond', `${FISH.stock} fingerlings`] };

  for (const [group, place, chip, n] of [
    ['cows', 'Cow pen', /Buy cows at the cow pen/, 2],
    ['hens', 'Chicken coop', /Buy hens at the chicken coop/, 4],
    ['fish', 'Fish pond', /Buy fingerlings at the fish pond/, FISH.stock],
  ] as const) {
    // the bottom-left card says where to go; tapping it walks the farmer there
    const card = page.locator('.hud-build', { hasText: chip });
    await expect(card).toBeVisible();
    await card.click();
    await expect(page.locator('.hud-place .is-enter')).toContainText(label[group][0], { timeout: 60_000 });
    await expect(page.locator('.hud-place .is-enter')).toContainText(label[group][1]);
    await optIn(page);
    const buy = page.locator('.buy-an');
    await expect(buy).toBeVisible();
    await expect(buy.locator('.buy-an-tag')).toContainText('Empty');
    await expect(buy.locator('.buy-an-count b')).toHaveText(label[group][2]);
    if (group !== 'hens') {
      await page.waitForTimeout(400);
      await page.screenshot({ path: `test-results/buy-animals/buy-${group}.png` });
    }
    await buy.locator('.buy-an-go').click();
    await expect(buy).toHaveCount(0);
    // the new animals drop in, then settle
    await expect.poll(world).toBeGreaterThan(0);
    if (group !== 'hens') {
      await page.waitForTimeout(500);
      await page.screenshot({ path: `test-results/buy-animals/${group}-arriving.png` });
    }
    await expect.poll(world, { timeout: 15_000 }).toBe(0);
    const s = await state(page);
    expect(group === 'fish' ? fishOf(s.fish).fish : tankOf(s.tank).herd[group]).toBe(n);
    expect(place).toBeTruthy();
  }
  expect(toBuyOf((await state(page)).tank)).toEqual([]);
  // the pen and coop now open on the animals, as before
  await expect(page.locator('.hud-place .is-enter')).toContainText('See the fish pond');
  await expect(page.locator('.hud-build', { hasText: /^Buy / })).toHaveCount(0);
  await page.screenshot({ path: 'test-results/buy-animals/all-in.png' });
});
