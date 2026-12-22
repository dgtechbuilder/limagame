import { expect, test } from '@playwright/test';
import { boot, eventNames, state, type Win } from './helpers';
import { initialState, reducer, type GameState } from '../src/state';
import { AREAS, AREA_IDS, BEFORE_RAID, BUILD_POINTS, areaOf, nextArea } from '../src/build/areas';
import { codeKind } from '../src/build/codes';
import { demoState } from '../src/build/demo';

/* The two ways into the game (docs/onboarding-flows.md): a demo code opens a fully built farm; everyone else walks in
   on a partly built farm, loses it to a locust swarm and fire, and builds it again one area at a time. */

const shots = process.env.LIMA_SHOTS;
const mid = (): GameState => ({ ...initialState, onboarded: true, farmer: { name: 'Wanjiku', look: 0 }, fs: { phase: 'review2', at: 'first', opened: true }, coins: 30_000 });
type World = { areasShown: () => { up: string[] }; raid: unknown };
const shown = () => (window as unknown as { __limaWorld: World }).__limaWorld.areasShown().up;

test('the demo code works however it is typed, and nothing else opens the demo', () => {
  for (const c of ['DEANERY', 'deanery', ' Deanery ', 'DEAN-ERY']) expect(codeKind(c)).toBe('demo');
  for (const c of ['', 'DEAN', 'D', 'DEANRY', 'toString', 'constructor']) expect(codeKind(c)).toBeNull();
});

test('the demo farm has every area, six growing farms, animals and money', () => {
  const s = demoState({ name: 'Wanjiku', look: 0 }, initialState.settings);
  expect(s.demo).toBe(true);
  expect(nextArea(s)).toBeNull();
  expect(s.raid).toBeUndefined();
  expect(s.fs.phase).toBe('done');
  expect(s.coins).toBeGreaterThanOrEqual(100_000);
  expect(s.trial?.crops).toHaveLength(6);
});

test('the raid takes every area, and each one is paid for and built once', () => {
  let s = reducer(mid(), { type: 'fs', phase: 'done' });
  expect(s.areas).toEqual(BEFORE_RAID);
  expect(s.raid).toBe('coming');
  s = reducer(s, { type: 'raidOver' });
  expect(s.areas).toEqual([]);
  // nothing opens at a site that is still ash
  const shut = reducer(s, { type: 'open', modal: { kind: 'greenhouse' } } as never);
  expect(shut.modal).toBeNull();
  expect(shut.toast?.text ?? JSON.stringify(shut.toast)).toContain('Build the greenhouse first');
  expect(reducer(s, { type: 'herdBuy', group: 'cows', n: 2 }).coins).toBe(s.coins);
  // the first is free, so a player with no money is never stuck
  const poor = reducer({ ...s, coins: 0 }, { type: 'areaBuild', id: 'market' });
  expect(poor.areas).toEqual(['market']);
  expect(reducer(poor, { type: 'areaBuild', id: 'coop' }).areas).toEqual(['market']);
  const before = s;
  for (const a of AREAS) {
    s = reducer(s, { type: 'areaBuild', id: a.id });
    expect(reducer(s, { type: 'areaBuild', id: a.id }).coins).toBe(s.coins);
  }
  expect(s.areas).toEqual(AREA_IDS);
  expect(s.coins).toBe(before.coins - AREAS.reduce((n, a) => n + a.price, 0));
  expect(s.points).toBe(before.points + AREAS.length * BUILD_POINTS);
  expect(nextArea(s)).toBeNull();
  // the session ending twice does not bring the locusts back
  expect(reducer(s, { type: 'fs', phase: 'done' }).raid).toBe('over');
});

test('a farm from before the raid keeps every area', () => {
  const s = { ...mid(), fs: { phase: 'done' as const, at: 'first' as const, opened: true } };
  expect(nextArea(s)).toBeNull();
  expect(reducer(s, { type: 'raidOver' }).areas).toBeUndefined();
});

test('first screen: a wrong code opens nothing, DEANERY opens the fully built farm', async ({ page }) => {
  await boot(page);
  await page.getByRole('button', { name: 'Have a code?' }).click();
  const code = page.locator('#game-code');
  await code.fill('deanry');
  await page.getByRole('button', { name: 'Open the farm' }).click();
  await expect(page.getByText('That code does not open anything')).toBeVisible();
  expect((await state(page)).demo).toBeFalsy();
  // no code: back to naming the farmer, like everyone else
  await page.getByRole('button', { name: 'Start without a code' }).click();
  await expect(page.getByText('Name your farmer')).toBeVisible();
  await page.getByRole('button', { name: 'Have a code?' }).click();
  await code.fill('Deanery');
  await code.press('Enter');
  await page.waitForFunction(() => !!(window as unknown as Win).__limaWorld);
  await expect.poll(() => page.evaluate(shown)).toEqual(AREA_IDS);
  expect((await state(page)).demo).toBe(true);
  await expect(page.locator('.raid')).toHaveCount(0);
  // the demo is still there after a reload
  await page.reload();
  await page.waitForFunction(() => !!(window as unknown as Win).__lima?.state);
  expect((await state(page)).demo).toBe(true);
});

test('without a code: the locusts and the fire take the farm, and the player builds the market again', async ({ page }) => {
  test.setTimeout(180_000);
  await boot(page);
  await page.evaluate(() => {
    const l = (window as unknown as Win).__lima;
    l.raidClock(3);
    l.dispatch({ type: 'reset', state: { farmer: { name: 'Wanjiku', look: 0 }, onboarded: true, coins: 30_000, fs: { phase: 'review2', at: 'first', opened: true } } });
    l.dispatch({ type: 'fs', phase: 'done' });
  });
  await expect(page.locator('.raid-line')).toBeVisible({ timeout: 60_000 });
  // nothing else on the screen while it plays
  await expect(page.locator('.hud-avatar')).toHaveCount(0);
  await expect(page.locator('.raid-line')).toContainText('Fire!', { timeout: 60_000 });
  const again = page.getByRole('dialog', { name: 'Start again' });
  await expect(again).toBeVisible({ timeout: 60_000 });
  expect(await page.evaluate(shown)).toEqual([]);
  if (shots) await page.screenshot({ path: `${shots}/start-again.png` });
  await again.getByRole('button', { name: 'Rebuild my farm' }).click();
  const picker = page.getByRole('dialog', { name: 'Pick your starter plant' });
  await picker.getByRole('radio', { name: /Maize/ }).click();
  await picker.locator('.starter-go').click();
  await expect(picker).toBeHidden();
  await page.evaluate(() => ((window as unknown as Win).__limaWorld!.speedScale = 4));
  await page.locator('.hud-build', { hasText: 'Build the market stall' }).click();
  const at = page.locator('.hud-place .is-enter');
  await expect(at).toContainText('Build the market stall', { timeout: 60_000 });
  await at.click();
  await page.getByRole('dialog', { name: 'Build the market stall' }).getByRole('button', { name: /Build it/ }).click();
  await expect.poll(() => page.evaluate(shown)).toEqual(['market']);
  expect((await state(page)).areas).toEqual(['market']);
  await expect(page.locator('.hud-build')).toContainText(`Build the ${areaOf('coop').name.toLowerCase()}`);
  expect(await eventNames(page)).toEqual(expect.arrayContaining(['raid_shown', 'area_built']));
  // the raid is seen once
  await page.reload();
  await page.waitForFunction(() => !!(window as unknown as Win).__limaWorld);
  await expect(page.locator('.raid')).toHaveCount(0);
});

test('the raid can be skipped', async ({ page }) => {
  await boot(page);
  await page.evaluate(() => {
    const l = (window as unknown as Win).__lima;
    l.dispatch({ type: 'reset', state: { farmer: { name: 'Otieno', look: 1 }, onboarded: true, fs: { phase: 'review2', at: 'first', opened: true } } });
    l.dispatch({ type: 'fs', phase: 'done' });
  });
  await page.getByRole('button', { name: /Skip/ }).click({ timeout: 60_000 });
  await expect(page.getByRole('dialog', { name: 'Start again' })).toBeVisible();
});
