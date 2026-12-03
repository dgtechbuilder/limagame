import { expect, test } from '@playwright/test';
import { boot, doJobs, optIn, state, type Win } from './helpers';
import { initialState, reducer, type GameState } from '../src/state';
import { lifeOf } from '../src/livestock/model';
import { FISH, STEPS, currentStep, fishOf, netDays, netTorn, stepDone, taskOf } from '../src/fish/model';
import { exposure, theftNight } from '../src/security/model';
import { SECTION_OPEN } from '../src/security/config';
import { SCENE_LABEL } from '../src/security/NightScene';
import { tankOf } from '../src/water/model';
import { CHECK_ORDER, subjectOf } from '../src/inspect/subjects';
import { urgentOf } from '../src/inspect/urgent';
import { TERMS } from '../src/learn/glossary';
import { pathOf, routeTo } from '../src/route';
import { BUSH_SPOTS, ROCK_SPOTS } from '../src/tidy/model';
import { COOP, FISH as FISH_SPOTS, HEN_FEED, KENNEL } from '../src/onsite/spots';
import { COOP_AT, FISH_POND_AT, HOUSE_AT } from '../src/world/field';
import { PLACES } from '../src/world/engine';
import { jobFor } from '../src/onsite/model';
import { cueOf } from '../src/audio/actions';

/* The fish pond in the animal section beside the chicken coop (src/fish), under its bird net, and its aquaculture
   training: six steps in order, like the crops' farming steps and the animals' daily care, with a tap-on-the-body
   fish check. A net left unchecked tears open: birds, thieves and predators come for the animal section. */

const game = (patch: Partial<GameState> = {}): GameState => ({ ...initialState, onboarded: true, fs: { phase: 'done', at: 'first', opened: true }, farmer: { name: 'Wanjiku', look: 0 }, coins: 10_000, ...patch });
const onDay = (d: number, patch: Partial<GameState> = {}) => game({ life: { ...lifeOf(undefined), day: d, started: 2 }, ...patch });
const act = (s: GameState, ...as: Parameters<typeof reducer>[1][]) => as.reduce(reducer, s);
const nextDay = (s: GameState) => ({ ...s, life: { ...lifeOf(s.life), day: lifeOf(s.life).day + 1 } });
const PREP = ['drain', 'lime', 'fill', 'screen', 'buy', 'float', 'release'] as const;

test('the training is six steps in order, each job teaching one thing; jobs out of order are refused', () => {
  expect(STEPS.map(s => s.label)).toEqual(['Prepare the pond', 'Stock the fingerlings', 'Feed them well', 'Mind the water and the net', 'Check the fish', 'Harvest and sell']);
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
  // step 4 also needs the bird net checked once
  expect(stepDone(fishOf(s.fish), 'water')).toBe(false);
  s = act(s, { type: 'fishCare', id: 'net' });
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
  for (let i = 0; i < 6; i++) s = act(nextDay(s), { type: 'fishCare', id: 'water' }, { type: 'fishCare', id: 'net' }, { type: 'fishCare', id: 'feedAm' }, { type: 'fishCare', id: 'feedPm' });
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
  expect(after.learned).toEqual(expect.arrayContaining([...PREP, 'feedAm', 'feedPm', 'water', 'net', 'dawn', 'exam', 'harvest']));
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

test('the animal section: the cow pen, the coop and the pond in a row along the back fence, the farmhouse to their right', () => {
  const p = FISH_POND_AT;
  const c = COOP_AT;
  // left to right: the pen's east fence (x -12), the coop, the pond inside its net's posts, the farmhouse
  expect(c.x - c.w / 2).toBeGreaterThan(-12 + 1.2);
  expect(c.x + c.w / 2 + 1.5).toBeLessThan(p.x - p.w / 2);
  expect(p.x + p.w / 2 + 2).toBeLessThan(HOUSE_AT.x - 3.2);
  // the pond is bigger than it was (2 × 1.8), and both stand clear of the back fence (z -21.2)
  expect(p.w * p.d).toBeGreaterThan(3 * 2.0 * 1.8);
  expect(p.z - p.d / 2 - 1.2).toBeGreaterThan(-21.2);
  expect(c.z - c.d / 2).toBeGreaterThan(-21.2);
  const inBox = (b: { x: number; z: number; w: number; d: number }, x: number, z: number, pad = 0) => Math.abs(x - b.x) < b.w / 2 + pad && Math.abs(z - b.z) < b.d / 2 + pad;
  const house = { ...HOUSE_AT, w: 6.4, d: 4.4 };
  for (const b of [p, c, house]) {
    for (const [x, z] of [...BUSH_SPOTS, ...ROCK_SPOTS]) expect(inBox(b, x, z, 1), `${x},${z}`).toBe(false);
    for (const [name, q] of Object.entries(PLACES)) expect(inBox(b, q.x, q.z, q.r), name).toBe(false);
  }
  for (const sp of [...Object.values(FISH_SPOTS), ...Object.values(COOP), HEN_FEED, KENNEL]) for (const b of [p, c, house]) expect(inBox(b, sp.x, sp.z, 0.3), JSON.stringify(sp)).toBe(false);
  // the farmer's spots by the pond and the coop never stand on a place's square (which would open its page)
  for (const sp of [...Object.values(FISH_SPOTS), ...Object.values(COOP), KENNEL]) for (const [name, q] of Object.entries(PLACES)) expect(Math.hypot(sp.x - q.x, sp.z - q.z), `${JSON.stringify(sp)} ${name}`).toBeGreaterThan(q.r);
});

test('the bird net: checked every day it stays whole; four days unchecked it tears open, and mending it costs twine', () => {
  let s = act(onDay(3), ...PREP.map(id => ({ type: 'fishTask' as const, id })));
  expect(taskOf('net')).toMatchObject({ kind: 'care', label: 'Check the bird net' });
  expect(TERMS.birdNet).toBeTruthy();
  // the net's days count from stocking
  expect(netTorn(fishOf(s.fish), 3)).toBe(false);
  s = act(s, { type: 'fishCare', id: 'net' });
  expect(s.toast?.text).toMatch(/Bird net checked/);
  expect(fishOf(s.fish).care.net).toBe(3);
  for (let i = 0; i < FISH.netOpen - 1; i++) s = nextDay(s);
  expect(netTorn(fishOf(s.fish), lifeOf(s.life).day)).toBe(false);
  s = nextDay(s);
  const day = lifeOf(s.life).day;
  expect(netDays(fishOf(s.fish), day)).toBe(FISH.netOpen);
  expect(netTorn(fishOf(s.fish), day)).toBe(true);
  // mending a torn net costs twine and a patch, and makes it whole again
  const coins = s.coins;
  s = act(s, { type: 'fishCare', id: 'net' });
  expect(s.toast?.text).toMatch(/Net mended: it had gone 4 days unchecked/);
  expect(coins - s.coins).toBe(FISH.mendCost);
  expect(netTorn(fishOf(s.fish), day)).toBe(false);
  // with no fish in, the net is not in play
  expect(netTorn(fishOf(undefined), 99)).toBe(false);
  // its job is walked round the pond, and it rustles
  const w = { ...s, view: 'world' as const };
  expect(jobFor(w, { type: 'fishCare', id: 'net' })).toMatchObject({ key: 'fish:net', title: 'Check the bird net' });
  expect(cueOf({ type: 'fishCare', id: 'net' }, s, s, true)).toBe('rustle');
});

test('a torn net: birds take fish at night, and the whole animal section is open to thieves and predators', () => {
  const stocked = act(onDay(3, { tank: { ...tankOf(undefined), herd: { cows: 2, hens: 6 } } as never }), ...PREP.map(id => ({ type: 'fishTask' as const, id })), { type: 'fishCare', id: 'net' });
  const whole = { ...stocked, life: { ...lifeOf(stocked.life), day: 5 } };
  const torn = { ...stocked, life: { ...lifeOf(stocked.life), day: 3 + FISH.netOpen } };
  const row = (s: GameState, t: string) => exposure(s, 0).find(x => x.target === t)!;
  // a whole net: no birds, a small chance of thieves at the pond
  expect(row(whole, 'birds').at).toBeNull();
  expect(row(whole, 'fish').at).toMatch(/300 tilapia/);
  // torn: the birds come, and the hens, the cows and the fish are each likelier to be taken
  expect(row(torn, 'birds').chance).toBeGreaterThan(0.5);
  for (const t of ['hens', 'predators', 'cows', 'fish']) {
    expect(row(torn, t).base, t).toBeCloseTo(row(whole, t).base * SECTION_OPEN, 5);
    expect(row(torn, t).why.join(' '), t).toMatch(/bird net has been torn/);
  }
  // a night with the net torn: the birds fly off with fish, told with its picture and the fix
  let night: ReturnType<typeof theftNight<GameState>> | null = null;
  for (let i = 0; i < 40 && !night?.events.some(e => e.scene === 'pondBirds'); i++) night = theftNight(torn, `net-${i}`, 0, '2026-11-30');
  const ev = night!.events.find(e => e.scene === 'pondBirds')!;
  expect(ev).toMatchObject({ kind: 'predator' });
  expect(ev.text).toMatch(/Birds got in through the torn net/);
  expect(ev.tip).toMatch(/Mend the bird net/);
  const f = fishOf(night!.state.fish);
  expect(f.fish).toBeLessThan(FISH.stock);
  expect(f.lost).toBe(FISH.stock - f.fish);
  expect(SCENE_LABEL.pondBirds).toMatch(/heron/);
  expect(SCENE_LABEL.fishThief).toMatch(/nets fish/);
  // a mended net keeps the birds off every night
  for (let i = 0; i < 20; i++) expect(theftNight(whole, `whole-${i}`, 0, '2026-11-30').events.some(e => e.scene === 'pondBirds')).toBe(false);
});

test('on the farm: the fish pond opens its training; a job is walked to the pond, and the fish swim once stocked', async ({ page }) => {
  await boot(page);
  await page.evaluate(() => (window as unknown as Win).__lima.jump({ view: 'world', coins: 20_000, life: { day: 3, date: null, started: 2 } } as never));
  await page.waitForFunction(() => !!(window as unknown as Win).__limaWorld);
  const places = await page.evaluate(() => (window as unknown as Win).__lima.places);
  await page.evaluate(at => (window as unknown as Win).__limaWorld!.spawn(at.x, at.z), places.fishpond);
  // an empty pond offers fingerlings to buy, or its training step by step
  await expect(page.locator('.hud-place .is-enter')).toContainText('Buy fish', { timeout: 60_000 });
  await optIn(page);
  await page.locator('.buy-an').getByRole('button', { name: /pond training/ }).click();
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
  // the bird net is whole; left unchecked four days it shows torn, and the birds come
  type W = { netIsTorn: () => boolean };
  expect(await page.evaluate(() => ((window as unknown as Win).__limaWorld as unknown as W).netIsTorn())).toBe(false);
  await page.evaluate(() => (window as unknown as Win).__lima.dispatch({ type: 'reset', state: { ...(window as unknown as Win).__lima.state, life: { ...(window as unknown as Win).__lima.state.life, day: 7 } } }));
  await expect.poll(() => page.evaluate(() => ((window as unknown as Win).__limaWorld as unknown as W).netIsTorn())).toBe(true);
});

test('the see-through coop: rows of hens on the perches and the day’s eggs in the nest boxes until collected', async ({ page }) => {
  await boot(page);
  await page.evaluate(() => (window as unknown as Win).__lima.jump({ view: 'world', coins: 20_000, life: { day: 4, date: null, started: 2, coop: 'basic', done: {} }, tank: { herd: { cows: 2, hens: 8 } } } as never));
  await page.waitForFunction(() => !!(window as unknown as Win).__limaWorld);
  type W = { coopInside: () => { hens: number; eggs: number } };
  const inside = () => page.evaluate(() => ((window as unknown as Win).__limaWorld as unknown as W).coopInside());
  // most of the 8 hens roost in rows inside; eggs wait in two nest boxes
  await expect.poll(inside).toEqual({ hens: 5, eggs: 2 });
  // collected: the nest boxes are empty
  await page.evaluate(() => (window as unknown as Win).__lima.dispatch({ type: 'reset', state: { ...(window as unknown as Win).__lima.state, life: { ...(window as unknown as Win).__lima.state.life, done: { eggs: 4 } } } }));
  await expect.poll(inside).toEqual({ hens: 5, eggs: 0 });
});

test('the Fish pond page: today’s care, the next training step, the fish check from Health', async ({ page }) => {
  await boot(page);
  const date = new Date().toISOString().slice(0, 10);
  await page.evaluate(
    d =>
      (window as unknown as Win).__lima.jump({
        view: 'classic', viewPicked: true,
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
