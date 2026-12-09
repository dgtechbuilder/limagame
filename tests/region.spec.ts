import { expect, test, type Page } from '@playwright/test';
import { COUNTRIES } from '../src/money';
import { COUNTRY_PLACE, REGIONS, greens, placeOf, setPlace } from '../src/region/model';
import { SAPLINGS, SOURCES, saplingOf, saplingsHere } from '../src/forest/model';
import { CROP_WORDS, STARTERS, startersHere } from '../src/trials/model';
import { PRODUCE } from '../src/produce/model';
import { DISHES } from '../src/produce/restaurant';
import { say } from '../src/first/data';
import { boot, optIn, state, type Win } from './helpers';

/* Where the player farms (src/region): the country picked when the farmer is made sets the starter crops, the leafy
   green on Farm 2, the maize dish, the cow and hen breeds, the fish, the native trees for the planting holes and the
   big trees outside the fence. "Somewhere else" plays the East African farm, so nothing changes for it. */

const shots = process.env.LIMA_SHOTS;

test.afterEach(() => setPlace(''));

test('every country the player can pick farms somewhere, and every region is whole', () => {
  for (const c of COUNTRIES) expect(COUNTRY_PLACE[c.id], c.name).toBeDefined();
  for (const r of Object.values(REGIONS)) {
    // 12 different native trees, one for each planting hole, each one a real tree with a published carbon source
    expect(r.saplings, r.region).toHaveLength(12);
    expect(new Set(r.saplings).size, r.region).toBe(12);
    for (const id of r.saplings) {
      const t = saplingOf(id);
      expect(t, id).toBeDefined();
      expect(SOURCES[t.source], id).toBeDefined();
      expect(t.grow.length, id).toBeGreaterThanOrEqual(3);
    }
    // starters are crops the farm can grow, maize always among them
    expect(r.starters).toContain('maize');
    for (const c of r.starters) expect(STARTERS.map(x => x.id)).toContain(c);
  }
  // every tree has one id, and every tree is offered somewhere
  expect(new Set(SAPLINGS.map(t => t.id)).size).toBe(SAPLINGS.length);
  const offered = new Set(Object.values(REGIONS).flatMap(r => r.saplings));
  for (const t of SAPLINGS) expect(offered.has(t.id), t.id).toBe(true);
});

test('somewhere else and Kenya play the East African farm the game was made for', () => {
  expect(placeOf('')).toEqual(REGIONS.east);
  expect(placeOf('KE')).toEqual(REGIONS.east);
  expect(placeOf('XX').region).toBe('east');
  setPlace('');
  expect(greens()).toBe('sukuma wiki');
  expect(CROP_WORDS.kale.name).toBe('sukuma wiki');
  expect(PRODUCE.sukuma.name).toBe('Sukuma wiki');
  expect(DISHES.find(d => d.id === 'ugali-sukuma')!.name).toBe('Ugali na sukuma wiki');
  expect(startersHere().map(c => c.id)).toEqual(['maize', 'beans', 'spinach', 'cabbage', 'yam']);
  expect(saplingsHere().map(t => t.id)).toContain('meruoak');
});

test('each country brings its own crops, greens, dish, breeds, fish and trees', () => {
  setPlace('NG');
  expect(startersHere().map(c => c.id)[0]).toBe('yam');
  expect(startersHere().find(c => c.id === 'beans')!.label).toBe('Cowpeas');
  expect(CROP_WORDS.kale.name).toBe('efo tete');
  expect(say("{name}'s {greens}", 'Ada')).toBe("Ada's efo tete");
  expect(DISHES.find(d => d.id === 'ugali-sukuma')!.name).toBe('Tuwo masara with efo tete');
  expect(placeOf('NG').cows.name).toBe('White Fulani');
  expect(placeOf('NG').fish.name).toBe('African catfish');
  expect(saplingsHere().map(t => t.id)).toEqual(expect.arrayContaining(['oilpalm', 'shea', 'parkia', 'iroko']));

  setPlace('ET');
  expect(CROP_WORDS.kale.name).toBe('gomen');
  expect(startersHere().map(c => c.id)).not.toContain('yam');
  expect(saplingsHere().map(t => t.id)).toEqual(expect.arrayContaining(['boswellia', 'juniper', 'hagenia', 'moringa']));

  setPlace('UG');
  expect(placeOf('UG').cows).toMatchObject({ name: 'Ankole', coat: 'red', horns: 'long' });
  expect(DISHES.find(d => d.id === 'beans-ugali')!.name).toBe('Posho and bean stew');

  setPlace('ZA');
  expect(placeOf('ZA').cows.coat).toBe('nguni');
  expect(placeOf('ZA').edgeTree).toBe('umbrella');
  expect(saplingsHere().map(t => t.id)).toEqual(expect.arrayContaining(['marula', 'mopane', 'kiaat']));

  setPlace('US');
  expect(CROP_WORDS.kale.name).toBe('collard greens');
  expect(placeOf('US').hens.name).toBe('Rhode Island Red');
  expect(placeOf('US').edgeTree).toBe('conifer');
  // North American trees use the temperate agroforestry figures, not the African ones
  for (const t of saplingsHere()) expect(t.source, t.id).toBe('temperate');
});

/** A game in this country, past the first session. */
async function farmIn(page: Page, country: string, extra: Record<string, unknown> = {}) {
  await boot(page);
  await page.evaluate(
    ([c, x]) => {
      const L = (window as unknown as Win).__lima;
      L.jump({ ...x, settings: { ...L.state.settings, country: c } });
    },
    [country, extra] as const,
  );
  await expect.poll(async () => (await state(page)).settings.country).toBe(country);
}

test('in Nigeria: yam first and cowpeas in the starter picker, beside the efo tete', async ({ page }) => {
  test.setTimeout(120_000);
  await farmIn(page, 'NG', { view: 'world', trial: null, trialHistory: [], coins: 5000, starter: null });
  await page.waitForFunction(() => !!(window as unknown as Win).__limaWorld && !!(window as unknown as Win).__lima.state.trial);
  const picker = page.getByRole('dialog', { name: 'Pick your starter plant' });
  await expect(picker).toBeVisible();
  await expect(picker.getByRole('radio')).toHaveText([/Yam/, /Maize/, /Cowpeas/, /Spinach/, /Cabbage/]);
  await expect(picker).toContainText('beside the efo tete');
  if (shots) {
    await page.waitForTimeout(800);
    await page.screenshot({ path: `${shots}/ng-starter-picker.png` });
  }
});

test('in Ethiopia: the planting holes offer the Horn’s native trees', async ({ page }) => {
  await farmIn(page, 'ET');
  await page.evaluate(() => (window.location.hash = '/mini-forest/planting'));
  const grid = page.locator('.fo-grid');
  await expect(grid.locator('.fo-card')).toHaveCount(12);
  await expect(grid).toContainText('Frankincense tree');
  await expect(grid).toContainText('African pencil cedar');
  await expect(grid).not.toContainText('Meru oak');
  await expect(page.locator('.pg-lead').first()).toContainText('native to the Horn of Africa and the Nile');
  if (shots) {
    await page.locator('.fo-grid').scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${shots}/et-planting.png` });
  }
});

test('in Uganda: the empty cow pen sells Ankole cows', async ({ page }) => {
  test.setTimeout(120_000);
  await farmIn(page, 'UG', { view: 'world', coins: 80_000, tank: { herd: { cows: 0, hens: 0 }, toBuy: ['cows', 'hens', 'fish'], cowsGiven: true } });
  await page.waitForFunction(() => !!(window as unknown as Win).__limaWorld);
  await page.evaluate(() => ((window as unknown as Win).__limaWorld!.speedScale = 4));
  await page.locator('.hud-build', { hasText: /Buy cows at the cow pen/ }).click();
  await expect(page.locator('.hud-place .is-enter')).toContainText('Buy cows', { timeout: 60_000 });
  await optIn(page);
  const buy = page.locator('.buy-an');
  await expect(buy).toBeVisible();
  await expect(buy.locator('.buy-an-breed')).toContainText('Ankole');
  if (shots) {
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${shots}/ug-buy-cows.png` });
  }
});
