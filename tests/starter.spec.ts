import { expect, test, type Page } from '@playwright/test';
import { boot, state, type Win } from './helpers';

/* The starter plant: a new farmer walking into the farm for the first time (after last season's harvest is looked
   back on in the story, and the first checks) picks one of five crops to grow on Farm 1 in the first planting period:
   maize, beans, spinach, cabbage or yam. Games from before the pick keep the maize they started with. */

const shots = process.env.LIMA_SHOTS;

/** A new farmer, just through the first session, walking into the farm. */
async function newFarmer(page: Page) {
  await boot(page);
  await page.evaluate(() => (window as unknown as Win).__lima.jump({ view: 'world', trial: null, trialHistory: [], coins: 5000, starter: null }));
  await page.waitForFunction(() => !!(window as unknown as Win).__limaWorld && !!(window as unknown as Win).__lima.state.trial);
}

test('walking into the farm for the first time: pick one of five starter plants, and it grows on Farm 1', async ({ page }) => {
  test.setTimeout(180_000);
  await newFarmer(page);
  const picker = page.getByRole('dialog', { name: 'Pick your starter plant' });
  await expect(picker).toBeVisible();
  await expect(picker.getByRole('radio')).toHaveText([/Maize/, /Beans/, /Spinach/, /Cabbage/, /Yam/]);
  // nothing is planted until a plant is picked
  const go = picker.locator('.starter-go');
  await expect(go).toHaveText('Tap a plant to choose it');
  await go.click();
  await expect(picker).toBeVisible();
  await page.waitForTimeout(800);
  if (shots) await page.screenshot({ path: `${shots}/starter-picker.png` });
  await picker.getByRole('radio', { name: /Yam/ }).click();
  await expect(picker.getByRole('radio', { name: /Yam/ })).toHaveAttribute('aria-checked', 'true');
  await expect(go).toHaveText('Plant yam on Farm 1');
  if (shots) await page.screenshot({ path: `${shots}/starter-picked.png` });
  await go.click();
  await expect(picker).toBeHidden();

  const s = await state(page);
  expect(s.starter).toBe('yam');
  expect(s.trial.crops).toEqual(['yam', 'kale']);
  await expect(page.locator('.hud-task')).toContainText('Clear Farm 1 for yam');
  if (shots) {
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${shots}/starter-task.png` });
  }
  // asked once: back on the farm later, the pick stays
  await page.reload();
  await page.waitForFunction(() => !!(window as unknown as Win).__limaWorld);
  await expect(page.getByRole('dialog', { name: 'Pick your starter plant' })).toHaveCount(0);
  expect((await state(page)).trial.crops[0]).toBe('yam');
});

test('every starter plant can be picked, once, and grows on Farm 1', async ({ page }) => {
  await boot(page);
  for (const crop of ['maize', 'beans', 'spinach', 'cabbage', 'yam']) {
    await page.evaluate(() => {
      const L = (window as unknown as Win).__lima;
      L.jump({ view: 'classic', viewPicked: true, trial: null, trialHistory: [], coins: 5000, starter: null });
      L.dispatch({ type: 'trialNew' });
    });
    await page.waitForFunction(() => !!(window as unknown as Win).__lima.state.trial);
    await page.evaluate(c => {
      const L = (window as unknown as Win).__lima;
      L.dispatch({ type: 'starter', crop: c });
      // a second pick changes nothing
      L.dispatch({ type: 'starter', crop: 'maize' });
    }, crop);
    await page.waitForFunction(() => !!(window as unknown as Win).__lima.state.starter);
    const s = await state(page);
    expect(s.starter).toBe(crop);
    expect(s.trial.crops).toEqual([crop, 'kale']);
  }
});

test('a game from before the pick keeps its maize, with no picker', async ({ page }) => {
  await boot(page);
  await page.evaluate(() => {
    const L = (window as unknown as Win).__lima;
    L.jump({ view: 'world', trial: null, trialHistory: [], coins: 5000 });
  });
  await page.waitForFunction(() => !!(window as unknown as Win).__lima.state.trial);
  // the save as it was before the starter plant: no `starter` in it
  await page.evaluate(() => {
    const raw = JSON.parse(window.localStorage.getItem('lima-farming-game:v2')!);
    delete raw.starter;
    window.localStorage.setItem('lima-farming-game:v2', JSON.stringify(raw));
  });
  await page.goto('./?dev');
  await page.waitForFunction(() => !!(window as unknown as Win).__limaWorld);
  const s = await state(page);
  expect(s.starter).toBe('maize');
  expect(s.trial.crops).toEqual(['maize', 'kale']);
  await expect(page.getByRole('dialog', { name: 'Pick your starter plant' })).toHaveCount(0);
});
