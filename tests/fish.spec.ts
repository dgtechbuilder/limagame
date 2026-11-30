import { expect, test } from '@playwright/test';
import { boot, doJobs, optIn, state, type Win } from './helpers';
import { initialState, reducer, type GameState } from '../src/state';
import { lifeOf } from '../src/livestock/model';
import { FISH, STEPS, currentStep, fishOf, stepDone } from '../src/fish/model';
import { CHECK_ORDER, subjectOf } from '../src/inspect/subjects';
import { urgentOf } from '../src/inspect/urgent';
import { TERMS } from '../src/learn/glossary';
import { pathOf, routeTo } from '../src/route';
import { BUSH_SPOTS, ROCK_SPOTS } from '../src/tidy/model';
import { COOP, FISH as FISH_SPOTS, HEN_FEED } from '../src/onsite/spots';
import { FISH_POND_AT, HOUSE_AT } from '../src/world/field';
import { PLACES } from '../src/world/engine';
import { jobFor } from '../src/onsite/model';
import { cueOf } from '../src/audio/actions';

/* The fish pond between the farmhouse and the chicken coop (src/fish), and its aquaculture training: six steps in
   order, like the crops' farming steps and the animals' daily care, with a tap-on-the-body fish check. */

const game = (patch: Partial<GameState> = {}): GameState => ({ ...initialState, onboarded: true, fs: { phase: 'done', at: 'first', opened: true }, farmer: { name: 'Wanjiku', look: 0 }, coins: 10_000, ...patch });
const onDay = (d: number, patch: Partial<GameState> = {}) => game({ life: { ...lifeOf(undefined), day: d, started: 2 }, ...patch });
const act = (s: GameState, ...as: Parameters<typeof reducer>[1][]) => as.reduce(reducer, s);
const nextDay = (s: GameState) => ({ ...s, life: { ...lifeOf(s.life), day: lifeOf(s.life).day + 1 } });
const PREP = ['drain', 'lime', 'fill', 'screen', 'buy', 'float', 'release'] as const;

test('the training is six steps in order, each job teaching one thing; jobs out of order are refused', () => {
  expect(STEPS.map(s => s.label)).toEqual(['Prepare the pond', 'Stock the fingerlings', 'Feed them well', 'Keep the water right', 'Check the fish', 'Harvest and sell']);
  for (const t of STEPS.flatMap(s => s.tasks)) {
    expect(t.tip.length, t.id).toBeGreaterThan(20);
    if (t.term) expect(TERMS[t.term], t.term).toBeTruthy();
  }
  let s = onDay(3);
  expect(currentStep(fishOf(s.fish)).id).toBe('pond');
  // stocking before the pond is ready, or liming before draining, is refused with what comes first
  s = act(s, { type: 'fishTask', id: 'buy' });
  expect(s.toast?.text).toMatch(/First: prepare the pond/);
  s = act(s, { type: 'fishTask', id: 'lime' });
  expect(s.toast?.text).toMatch(/First: drain and dry the bottom/);
  expect(fishOf(s.fish).done).toEqual([]);
  // feeding an empty pond is refused too
  s = act(s, { type: 'fishCare', id: 'feedAm' });
  expect(s.toast?.text).toMatch(/No fish in the pond yet/);

  const coins = s.coins;
  s = act(s, ...PREP.map(id => ({ type: 'fishTask' as const, id })));
  const f = fishOf(s.fish);
  expect(f.done).toEqual([...PREP]);
  expect(stepDone(f, 'pond') && stepDone(f, 'stock')).toBe(true);
  expect(f).toMatchObject({ stocked: 3, fish: FISH.stock, grams: FISH.startG });
  // lime, manure, mesh and the fingerlings were paid for
  expect(coins - s.coins).toBe(20 + 15 + 10 + 300);
  expect(s.toast?.text).toMatch(/Release them at dawn: done/);
  expect(currentStep(f).id).toBe('feed');
});

test('daily care: two feeds a day grow the fish; the water left unchecked too long kills some at dawn', () => {
  let s = act(onDay(3), ...PREP.map(id => ({ type: 'fishTask' as const, id })));
  const coins = s.coins;
  s = act(s, { type: 'fishCare', id: 'feedAm' }, { type: 'fishCare', id: 'feedPm' });
  expect(fishOf(s.fish).grams).toBe(FISH.startG + 2 * FISH.perFeed);
  expect(coins - s.coins).toBe(2 * FISH.feedCost);
  // once a day each
  s = act(s, { type: 'fishCare', id: 'feedAm' });
  expect(s.toast?.text).toMatch(/done today/);
  expect(stepDone(fishOf(s.fish), 'feed')).toBe(true);
  // two days with no water check: the fish gasp at dawn (red on the check) and the next feed loses some
  s = nextDay(nextDay(s));
  expect(urgentOf(s, 'fish').map(u => u.mark)).toEqual(['gasp', 'hungry']);
  s = act(s, { type: 'fishCare', id: 'feedAm' });
  const f = fishOf(s.fish);
  expect(f.fish).toBe(FISH.stock - Math.round(FISH.stock * FISH.gaspLoss));
  expect(f.lost).toBe(Math.round(FISH.stock * FISH.gaspLoss));
  expect(s.toast?.text).toMatch(/died gasping at dawn/);
  // checking the water clears it
  s = act(s, { type: 'fishCare', id: 'water' });
  expect(urgentOf(s, 'fish')).toEqual([]);
});

test('the fish check is step 5; the harvest waits for every step and plate size, pays, and starts the next cycle', () => {
  let s = act(onDay(3), ...PREP.map(id => ({ type: 'fishTask' as const, id })));
  s = act(s, { type: 'fishCare', id: 'feedAm' }, { type: 'fishCare', id: 'feedPm' }, { type: 'fishCare', id: 'water' }, { type: 'fishTask', id: 'dawn' });
  expect(stepDone(fishOf(s.fish), 'water')).toBe(true);
  s = act(s, { type: 'fishHarvest' });
  expect(s.toast?.text).toMatch(/First: check the fish/);
  // a check of every part of the fish
  s = act(s, { type: 'checkDone', subject: 'fish', checked: subjectOf('fish').parts.length });
  expect(fishOf(s.fish).done).toContain('exam');
  expect(s.checks?.full?.fish).toBe(3);
  s = act(s, { type: 'fishHarvest' });
  expect(s.toast?.text).toMatch(/Not yet: the fish are 50 g/);
  // feed and check the water every day to plate size
  for (let i = 0; i < 6; i++) s = act(nextDay(s), { type: 'fishCare', id: 'water' }, { type: 'fishCare', id: 'feedAm' }, { type: 'fishCare', id: 'feedPm' });
  const f = fishOf(s.fish);
  expect(f.grams).toBeGreaterThanOrEqual(FISH.harvestG);
  expect(f.lost).toBe(0);
  const coins = s.coins;
  const points = s.points;
  s = act(s, { type: 'fishHarvest' });
  const kg = Math.round((FISH.stock * f.grams) / 100) / 10;
  expect(s.coins - coins).toBe(Math.round(kg * FISH.pricePerKg));
  expect(s.points - points).toBe(FISH.points.harvest);
  expect(s.toast?.text).toMatch(/300 tilapia netted/);
  const after = fishOf(s.fish);
  expect(after).toMatchObject({ cycle: 2, done: [], stocked: null, fish: 0 });
  expect(after.harvests).toHaveLength(1);
  expect(after.learned).toEqual(expect.arrayContaining([...PREP, 'feedAm', 'feedPm', 'water', 'dawn', 'exam', 'harvest']));
  expect(currentStep(after).id).toBe('pond');
  // the sale is in the wallet
  expect(JSON.stringify(s.wallet)).toContain('Fish pond: 300 tilapia');
});

test('the fish check: thirteen parts in four sections, early signs on its parts, listed last on Farm checks', () => {
  const def = subjectOf('fish');
  expect(CHECK_ORDER[CHECK_ORDER.length - 1]).toBe('fish');
  expect(def.sections.map(x => x.label)).toEqual(['Head', 'Body', 'The water', 'Round the pond']);
  expect(def.parts).toHaveLength(13);
  // spots far enough apart to tap
  for (const a of def.parts) for (const b of def.parts) if (a !== b) expect(Math.hypot(a.at.x - b.at.x, a.at.y - b.at.y), `${a.id}/${b.id}`).toBeGreaterThanOrEqual(28);
});

test('fish pond addresses, sounds and the walk to the pond', () => {
  expect(pathOf({ ...initialState, modal: { kind: 'fish', tab: 'steps' } } as GameState)).toBe('/fish-pond/training');
  expect(pathOf({ ...initialState, modal: { kind: 'checks', subject: 'fish' } } as GameState)).toBe('/farm-checks/fish');
  expect(routeTo(game(), '/fish-pond/harvest')).toContainEqual({ type: 'open', modal: { kind: 'fish', tab: 'harvest' } });
  const s = game();
  expect(cueOf({ type: 'fishCare', id: 'feedAm' }, s, s, true)).toBe('splash');
  expect(cueOf({ type: 'fishTask', id: 'lime' }, s, s, true)).toBe('sprinkle');
  expect(cueOf({ type: 'fishHarvest' }, s, s, true)).toBe('net');
  const w = { ...s, view: 'world' as const };
  expect(jobFor(w, { type: 'fishCare', id: 'feedAm' })).toMatchObject({ key: 'fish:feedAm', where: 'the fish pond' });
  expect(jobFor(w, { type: 'fishTask', id: 'release' })).toMatchObject({ key: 'fish:release' });
});

test('the pond stands between the farmhouse and the coop, clear of the tidy-up, the places and the hens', () => {
  const p = FISH_POND_AT;
  expect(p.x - p.w / 2).toBeGreaterThan(HOUSE_AT.x + 3.2);
  expect(p.x + p.w / 2).toBeLessThan(6.9);
  const inPond = (x: number, z: number, pad = 0) => Math.abs(x - p.x) < p.w / 2 + pad && Math.abs(z - p.z) < p.d / 2 + pad;
  for (const [x, z] of [...BUSH_SPOTS, ...ROCK_SPOTS]) expect(inPond(x, z, 1), `${x},${z}`).toBe(false);
  for (const [name, q] of Object.entries(PLACES)) expect(inPond(q.x, q.z, q.r), name).toBe(false);
  for (const sp of [...Object.values(FISH_SPOTS), ...Object.values(COOP), HEN_FEED]) expect(inPond(sp.x, sp.z, 0.3), JSON.stringify(sp)).toBe(false);
  // the farmer's spots by the pond never stand on a place's square (which would open its page)
  for (const sp of Object.values(FISH_SPOTS)) for (const [name, q] of Object.entries(PLACES)) expect(Math.hypot(sp.x - q.x, sp.z - q.z), name).toBeGreaterThan(q.r);
});

test('on the farm: the fish pond opens its training; a job is walked to the pond, and the fish swim once stocked', async ({ page }) => {
  await boot(page);
  await page.evaluate(() => (window as unknown as Win).__lima.jump({ view: 'world', coins: 20_000, life: { day: 3, date: null, started: 2 } } as never));
  await page.waitForFunction(() => !!(window as unknown as Win).__limaWorld);
  const places = await page.evaluate(() => (window as unknown as Win).__lima.places);
  await page.evaluate(at => (window as unknown as Win).__limaWorld!.spawn(at.x, at.z), places.fishpond);
  await expect(page.locator('.hud-place .is-enter')).toContainText('See the fish pond', { timeout: 60_000 });
  await optIn(page);
  const pond = page.getByRole('dialog', { name: 'Fish pond', exact: true });
  await expect(pond).toBeVisible();
  await expect(page).toHaveURL(/#\/fish-pond\/training$/);
  await expect(pond.locator('.fp-rail li')).toHaveCount(6);
  await expect(pond.getByRole('region', { name: 'Step 1: Prepare the pond' })).toBeVisible();
  // the first job: the page closes and the farmer walks to the pond to do it by hand
  await pond.getByRole('button', { name: 'Drain and dry the bottom', exact: true }).click();
  await expect(pond).toBeHidden();
  expect((await state(page)).jobs[0]).toMatchObject({ key: 'fish:drain', where: 'the fish pond' });
  await doJobs(page);
  await expect.poll(async () => (await state(page)).fish?.done ?? []).toEqual(['drain']);
  // the fish appear in the pond once it is stocked
  expect(await page.evaluate(() => (window as unknown as Win & { __limaWorld: { fishInPond: () => number } }).__limaWorld.fishInPond())).toBe(0);
  await page.evaluate(() => (window as unknown as Win).__lima.dispatch({ type: 'reset', state: { ...(window as unknown as Win).__lima.state, fish: { done: ['drain', 'lime', 'fill', 'screen', 'buy', 'float', 'release'], stocked: 3, fish: 300, grams: 10 } } }));
  await expect.poll(() => page.evaluate(() => (window as unknown as Win & { __limaWorld: { fishInPond: () => number } }).__limaWorld.fishInPond())).toBe(10);
});

test('the Fish pond page: today’s care, the next training step, the fish check from Health', async ({ page }) => {
  await boot(page);
  const date = new Date().toISOString().slice(0, 10);
  await page.evaluate(
    d =>
      (window as unknown as Win).__lima.jump({
        view: 'classic',
        coins: 20_000,
        life: { day: 4, started: 2, date: d },
        fish: { done: ['drain', 'lime', 'fill', 'screen', 'buy', 'float', 'release'], stocked: 3, fish: 300, grams: 10, care: { water: 3 } },
        modal: { kind: 'menu' },
      } as never),
    date,
  );
  await page.getByRole('button', { name: 'Fish pond', exact: true }).click();
  const pond = page.getByRole('dialog', { name: 'Fish pond', exact: true });
  await expect(page).toHaveURL(/#\/fish-pond\/today$/);
  await expect(pond).toContainText('Step 3 of 6');
  // in the classic farm, the care is done at once
  await pond.getByRole('button', { name: /^Morning feed for/ }).first().click();
  await expect.poll(async () => (await state(page)).fish.grams).toBe(30);
  await expect(pond.locator('[data-task="feedAm"]').first()).toContainText('Done today');
  await pond.getByRole('button', { name: 'Health' }).click();
  await expect(page).toHaveURL(/#\/fish-pond\/health$/);
  await pond.getByRole('button', { name: /Examine the fish/ }).click();
  await expect(page.getByRole('dialog', { name: 'Examine the fish' })).toBeVisible();
  await expect(page).toHaveURL(/#\/farm-checks\/fish$/);
});
