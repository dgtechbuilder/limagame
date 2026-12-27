import { expect, test, type Page } from '@playwright/test';
import { boot } from './helpers';

/* The plants of the 3D farm (src/world/crops.ts, sway.ts): they bend in the wind, a harvested tile's produce jumps out
   and flies to the farmer, and both stop for a player who asked for less motion. */

type W = Window & {
  __lima: { state: any; jump: (s: Record<string, unknown>) => void; scenario: (k: string) => unknown; plots: { x: number; z: number }[] };
  __limaWorld?: { spawn: (x: number, z: number) => void; plantsNow: () => { wind: { time: number; power: number }; flying: number; motes: boolean } };
};
const now = (page: Page) => page.evaluate(() => (window as unknown as W).__limaWorld!.plantsNow());

/** Harvest day on Farm 1, nothing picked yet. */
async function harvestDay(page: Page, reduceMotion: boolean) {
  await boot(page);
  await page.evaluate(() => (window as unknown as W).__lima.scenario('plots'));
  await page.waitForFunction(() => !!(window as unknown as W).__lima.state.trial);
  await page.evaluate(still => {
    const L = (window as unknown as W).__lima;
    const t = L.state.trial;
    const FULL = (1 << 20) - 1;
    const marks: Record<string, number> = {};
    for (let f = 0; f < t.plans.length; f++) for (const job of ['prep', 'sow', 'setupFeed']) marks[`${f}:${job}`] = FULL;
    L.jump({ view: 'world', modal: null, settings: { ...L.state.settings, reduceMotion: still, night: 'day' }, trial: { ...t, phase: 'growing', day: 7 }, field: { ...L.state.field, cycle: t.cycle, marks } });
  }, reduceMotion);
  await page.waitForFunction(() => !!(window as unknown as W).__limaWorld);
}
const pickFarm1 = (page: Page) =>
  page.evaluate(() => {
    const w = window as unknown as W;
    w.__limaWorld!.spawn(w.__lima.plots[0].x, w.__lima.plots[0].z);
  });
const picked = (page: Page) => page.evaluate(() => (window as unknown as W).__lima.state.field.marks['0:harvest'] ?? 0);

test('the plants sway, and picked produce flies to the farmer', async ({ page }) => {
  await harvestDay(page, false);
  const a = await now(page);
  expect(a.wind.power).toBe(1);
  await expect.poll(async () => (await now(page)).wind.time).toBeGreaterThan(a.wind.time);
  await pickFarm1(page);
  await page.waitForFunction(() => (window as unknown as W).__limaWorld!.plantsNow().flying > 0, null, { polling: 'raf' });
  await expect.poll(() => picked(page)).toBeGreaterThan(0);
  // it all lands, and the air clears
  await expect.poll(async () => (await now(page)).flying).toBe(0);
});

test('with Reduce motion on, the plants stand still and the harvest still counts', async ({ page }) => {
  await harvestDay(page, true);
  await expect.poll(async () => (await now(page)).wind.power).toBe(0);
  await pickFarm1(page);
  await expect.poll(() => picked(page)).toBeGreaterThan(0);
  const n = await now(page);
  expect(n.flying).toBe(0);
  expect(n.motes).toBe(false);
});
