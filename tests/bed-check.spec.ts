import { expect, test } from '@playwright/test';
import { boot, scenario, state, type Win } from './helpers';

/* Walking onto, or across, a farm's beds pops up that farm's check, so it is not only on the clipboard sign at the
   bed's corner (World.tsx bedOffer). Once per farm a day, and it can be put off. */

const world = (page: import('@playwright/test').Page) => ({
  walk: (x: number, z: number) => page.evaluate(([x, z]) => (window as unknown as Win).__limaWorld!.walkTo(x, z), [x, z] as const),
  spawn: (x: number, z: number) => page.evaluate(([x, z]) => (window as unknown as Win).__limaWorld!.spawn(x, z), [x, z] as const),
});
const plotsOf = (page: import('@playwright/test').Page) => page.evaluate(() => (window as unknown as Win).__lima.plots);

test('walking across Farm 1 pops up its check; Check now opens the plant exam', async ({ page }) => {
  await boot(page);
  await scenario(page, 'voice');
  const plots = await plotsOf(page);
  const w = world(page);
  // start left of Farm 1 and walk straight across it to the far side
  await w.spawn(plots[0].x - 4, plots[0].z);
  await expect(page.locator('.bed-check')).toHaveCount(0);
  await w.walk(plots[0].x + 4, plots[0].z);
  const pop = page.locator('.bed-check');
  await expect(pop).toContainText('Check Farm 1?');
  // it stays up after the farmer has walked off the far side, until answered
  await expect.poll(async () => (await page.evaluate(() => (window as unknown as Win).__limaWorld!.farmerAt())).x).toBeGreaterThan(plots[0].x + 3);
  await expect(pop).toBeVisible();
  await pop.getByRole('button', { name: 'Check now' }).click();
  await expect(page.locator('.ex[role="dialog"]')).toBeVisible({ timeout: 30_000 });
  await expect(pop).toHaveCount(0);
});

test('put off, the pop-up does not come back for that farm today', async ({ page }) => {
  await boot(page);
  const c = await scenario(page, 'voice');
  const plots = await plotsOf(page);
  const w = world(page);
  await w.spawn(plots[0].x - 4, plots[0].z);
  await w.walk(plots[0].x, plots[0].z);
  const pop = page.locator('.bed-check');
  await expect(pop).toContainText('Check Farm 1?');
  await pop.getByRole('button', { name: 'Not now' }).click();
  await expect(pop).toHaveCount(0);
  // off the beds and back on: nothing new
  await w.walk(plots[0].x - 4, plots[0].z);
  await expect.poll(async () => (await page.evaluate(() => (window as unknown as Win).__limaWorld!.farmerAt())).x).toBeLessThan(plots[0].x - 3);
  await w.walk(plots[0].x, plots[0].z);
  await expect.poll(async () => Math.abs((await page.evaluate(() => (window as unknown as Win).__limaWorld!.farmerAt())).x - plots[0].x)).toBeLessThan(0.5);
  await page.waitForTimeout(600);
  await expect(pop).toHaveCount(0);
  // no check was recorded by the pop-up itself
  expect((await state(page)).trial.checks[`0:${c.day}`]).toBeUndefined();
});

test('walking from Farm 1 onto Farm 2 swaps the pop-up for Farm 2', async ({ page }) => {
  await boot(page);
  await scenario(page, 'voice');
  const plots = await plotsOf(page);
  const w = world(page);
  await w.spawn(plots[0].x - 4, plots[0].z);
  await w.walk(plots[0].x, plots[0].z);
  const pop = page.locator('.bed-check');
  await expect(pop).toContainText('Check Farm 1?');
  // straight onto the next farm: Farm 1's pop-up goes, Farm 2's comes up
  await w.walk(plots[1].x, plots[1].z);
  await expect(pop).toContainText('Check Farm 2?', { timeout: 20_000 });
  await expect(pop).toHaveCount(1);
  await page.screenshot({ path: 'test-results/bed-check-farm2.png' });
  // and back onto Farm 1 (already offered today): Farm 2's goes and nothing replaces it
  await w.walk(plots[0].x, plots[0].z);
  await expect(pop).toHaveCount(0, { timeout: 20_000 });
});
