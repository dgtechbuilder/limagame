import { expect, test } from '@playwright/test';
import { boot, playTiming, state, type Win } from './helpers';
import { initialState, reducer, saleQuote, type GameState } from '../src/state';
import { payClock } from '../src/climate/track';
import { achClock } from '../src/achievements/track';
import { routeTo } from '../src/route';
import { COMMON_PLAN, harvestFarm, newTrial, type Trial } from '../src/trials/model';
import { tankOf } from '../src/water/model';
import { WATER } from '../src/water/config';
import { CARE, LIFE, coopOption, issueOf } from '../src/livestock/config';
import { animalNight, animalWater, careLeft, eggsToday, giveCows, lifeOf, milkToday, triedNow, type LifeState } from '../src/livestock/model';
import { MEASURES, STORE_THEFT, measureOf } from '../src/security/config';
import { cutFor, exposure, harvestLessTheft, securityOf, theftNight } from '../src/security/model';

/* The cows and the hens (src/livestock) and theft (src/security): care from day 2, the chicken coop, diseases by their
   signs, the water the animals use and waste, thefts at night and what stops them, played through the reducer, and
   the Animals and Security pages played in the browser. */

let day = '2026-11-15';
payClock.today = () => day;
achClock.today = () => day;

const game = (patch: Partial<GameState> = {}): GameState => ({ ...initialState, onboarded: true, fs: { phase: 'done', at: 'first', opened: true }, farmer: { name: 'Wanjiku', look: 0 }, coins: 50_000, ...patch });
/** A game on day 2 or later: the animals are in the player's care. */
const inCare = (life: Partial<LifeState> = {}, patch: Partial<GameState> = {}): GameState => game({ life: { day: 2, started: 2, date: day, ...life }, ...patch });
const act = (s: GameState, a: Parameters<typeof reducer>[1]) => reducer(s, a);

test('every new game starts with cows, hens and their first milk and eggs, sold once on day 1', () => {
  day = '2026-11-15';
  let s = act(game(), { type: 'climateTick' });
  // the cows and hens that came with the farm
  expect(tankOf(s.tank).herd).toEqual({ cows: WATER.herd.cows, hens: WATER.herd.hens });
  expect(tankOf(s.tank).herd.cows).toBeGreaterThan(0);
  expect(tankOf(s.tank).herd.hens).toBeGreaterThan(0);
  // and what they have given already, waiting to be sold before the daily care starts
  expect(lifeOf(s.life).larder).toEqual(LIFE.larder);
  const value = Math.round(LIFE.larder.milk * LIFE.milk.price + LIFE.larder.eggs * LIFE.eggs.price);
  // a small start: about KSh 1,000, not a jump on the starting money
  expect(value).toBeGreaterThan(0);
  expect(value).toBeLessThan(initialState.coins * 0.01);
  const coins = s.coins;
  s = act(s, { type: 'animalLarder' });
  expect(s.coins).toBe(coins + value);
  expect(lifeOf(s.life).larder).toBeNull();
  expect(lifeOf(s.life).totals).toMatchObject({ milk: LIFE.larder.milk, eggs: LIFE.larder.eggs, earned: value });
  // once only
  s = act(s, { type: 'animalLarder' });
  expect(s.coins).toBe(coins + value);
  expect(s.toast?.text).toMatch(/sold already/);
  // the daily care still starts on day 2: the next day's milk and eggs come from it
  day = '2026-11-16';
  s = act(s, { type: 'climateTick' });
  expect(lifeOf(s.life).today).toMatchObject({ milk: 0, eggs: 0, earned: 0 });
  expect(careLeft(s).map(c => c.id)).toEqual(expect.arrayContaining(['milk', 'eggs']));
  // a farm saved before the larder existed does not get it
  expect(lifeOf({ day: 5 }).larder).toBeNull();
});

test('a game saved without cows gets the starting cows once when it opens; a farm with cows is left as it is', () => {
  // a save whose cows were all sold (or died): the cows come home, healthy, their problems gone, the hens as they were
  const old = { coins: 9000, tank: { level: 300, herd: { cows: 0, hens: 7 } }, life: { day: 9, health: { cows: 20, hens: 60 }, issues: [{ id: 'ecf' as const, since: 8 }, { id: 'newcastle' as const, since: 8 }], log: [] } };
  const got = giveCows(old);
  expect(got.tank.herd).toEqual({ cows: WATER.herd.cows, hens: 7 });
  expect(got.tank.cowsGiven).toBe(true);
  expect(got.tank.level).toBe(300);
  expect(got.coins).toBe(9000);
  expect(lifeOf(got.life).health).toEqual({ cows: LIFE.health.start, hens: 60, fish: LIFE.health.start });
  expect(lifeOf(got.life).issues.map(i => i.id)).toEqual(['newcastle']);
  expect(lifeOf(got.life).log[0]).toMatchObject({ day: 9, text: expect.stringMatching(/cows came home/) });
  // once only: if they are sold again, they stay sold
  const sold = { ...got, tank: { ...got.tank, herd: { cows: 0, hens: 7 } } };
  expect(giveCows(sold)).toBe(sold);
  // a farm that already has cows keeps its own number, never doubled
  const four = giveCows({ tank: { herd: { cows: 4, hens: 2 } } });
  expect(four.tank.herd).toEqual({ cows: 4, hens: 2 });
  expect(four.tank.cowsGiven).toBe(true);
  // a new game is marked already, and a save with no tank has the starting cows by default
  expect(tankOf(undefined).cowsGiven).toBe(true);
  expect(giveCows({ coins: 1 })).toEqual({ coins: 1 });
});

test('an old save on the classic farm opens on the 3D farm, so the morning news shows over it; a picked Classic stays', async ({ page }) => {
  await boot(page);
  const done = { onboarded: true, farmer: { name: 'Wanjiku', look: 0 }, fs: { phase: 'done', at: 'first', opened: true } };
  const old = { ...(await state(page)), ...done, view: 'classic' };
  delete (old as { viewPicked?: boolean }).viewPicked;
  await page.evaluate(s => window.localStorage.setItem('lima-farming-game:v2', JSON.stringify(s)), old);
  await boot(page, false);
  expect((await state(page)).view).toBe('world');
  await page.waitForFunction(() => !!(window as unknown as { __limaWorld?: unknown }).__limaWorld);
  await expect(page.locator('.farm-bg:not(.world-loading .farm-bg)')).toHaveCount(0);

  // Classic picked in Settings is kept (written before the game starts, so the page closing cannot save over it)
  await page.addInitScript(s => {
    if (window.sessionStorage.getItem('picked')) return;
    window.sessionStorage.setItem('picked', '1');
    window.localStorage.setItem('lima-farming-game:v2', s);
  }, JSON.stringify({ ...old, viewPicked: true }));
  await boot(page, false);
  expect((await state(page)).view).toBe('classic');
});

test('an old save opened in the browser has its cows on the farm', async ({ page }) => {
  await boot(page);
  const saved = { ...(await state(page)), onboarded: true, tank: { level: 300, herd: { cows: 0, hens: 4 } } };
  await page.evaluate(s => window.localStorage.setItem('lima-farming-game:v2', JSON.stringify(s)), saved);
  await boot(page, false);
  const s = await state(page);
  expect(tankOf(s.tank).herd.cows).toBe(WATER.herd.cows);
  expect(tankOf(s.tank).cowsGiven).toBe(true);
});

test('the animals come into the player’s care on day 2, with the coop, and a dialog says so', () => {
  day = '2026-11-15';
  let s = act(game(), { type: 'climateTick' });
  expect(lifeOf(s.life).day).toBe(1);
  // before day 2: no care (the coop can be upgraded from day 1: see systems.spec.ts)
  expect(careLeft(s)).toHaveLength(0);
  s = act(s, { type: 'animalCare', id: 'cowFeed' });
  expect(s.toast?.text).toMatch(/from day 2/);
  // the night passes: day 2
  day = '2026-11-16';
  s = act(s, { type: 'climateTick' });
  expect(lifeOf(s.life).day).toBe(2);
  expect(s.success?.kind).toBe('day2');
  expect(careLeft(s).map(c => c.id)).toEqual(expect.arrayContaining(['cowFeed', 'cowWater', 'milk', 'henFeed', 'henWater', 'eggs']));
  // the coop can be built now
  const coins = s.coins;
  s = act(s, { type: 'coopBuild', id: 'basic' });
  expect(lifeOf(s.life).coop).toBe('basic');
  const basic = coopOption('basic')!.price;
  expect(s.coins).toBe(coins - basic);
  // the raised coop opens on day 3 (src/unlock/model.ts); the movable coop is open on day 2
  s = act(s, { type: 'coopBuild', id: 'secure' });
  expect(lifeOf(s.life).coop).toBe('basic');
  // an upgrade pays the difference and a little for the work
  s = act(s, { type: 'coopBuild', id: 'mobile' });
  expect(lifeOf(s.life).coop).toBe('mobile');
  expect(s.coins).toBe(coins - coopOption('mobile')!.price - 300);
  // shutting the coop is a job once it is built
  expect(careLeft(s).map(c => c.id)).toContain('closeCoop');
});

test('a day of care: feed and water first, then the milk and eggs pay; each job once a day', () => {
  let s = inCare();
  const unfed = milkToday(s);
  s = act(s, { type: 'animalCare', id: 'cowFeed' });
  expect(s.coins).toBe(50_000 - CARE.find(c => c.id === 'cowFeed')!.costEach! * 2);
  s = act(s, { type: 'animalCare', id: 'cowWater' });
  expect(milkToday(s)).toBeGreaterThan(unfed);
  const before = s.coins;
  const litres = milkToday(s);
  s = act(s, { type: 'animalCare', id: 'milk' });
  expect(s.coins).toBe(before + Math.round(litres * LIFE.milk.price));
  expect(lifeOf(s.life).today.milk).toBe(litres);
  // twice is refused
  const again = act(s, { type: 'animalCare', id: 'milk' });
  expect(again.coins).toBe(s.coins);
  expect(again.toast?.text).toMatch(/done today/);
  // the hens
  s = act(act(s, { type: 'animalCare', id: 'henFeed' }), { type: 'animalCare', id: 'henWater' });
  const eggs = eggsToday(s);
  s = act(s, { type: 'animalCare', id: 'eggs' });
  expect(lifeOf(s.life).today.eggs).toBe(eggs);
});

test('water: the trough needs water in the tank, and a leaking trough wastes it until fixed', () => {
  // a tank too low for the cows' trough
  let s = inCare({}, { tank: { ...tankOf(undefined), level: 40 } });
  s = act(s, { type: 'animalCare', id: 'cowWater' });
  expect(lifeOf(s.life).done.cowWater).toBeUndefined();
  expect(s.toast?.text).toMatch(/Buy water/);
  // a leak adds 300 L a day to what the animals use, and the night takes it from the tank
  const leaking = inCare({ issues: [{ id: 'leak', since: 2 }] }, { tank: { ...tankOf(undefined), level: 5000 } });
  expect(animalWater(leaking).extra).toBe(issueOf('leak').water);
  const night = animalNight(leaking, 'test');
  expect(tankOf(night.state.tank).level).toBe(5000 - issueOf('leak').water!);
  // the right fix stops it
  const fixed = act(leaking, { type: 'animalFix', issue: 'leak', fix: 'valve' });
  expect(lifeOf(fixed.life).issues).toHaveLength(0);
  expect(animalWater(fixed).extra).toBe(0);
});

test('diseases: a wrong fix costs and the problem stays; the right one clears it and pays points', () => {
  let s = inCare({ issues: [{ id: 'ecf', since: 2 }] });
  const wrong = issueOf('ecf').fixes.find(f => !f.right)!;
  s = act(s, { type: 'animalFix', issue: 'ecf', fix: wrong.id });
  expect(lifeOf(s.life).issues.map(i => i.id)).toEqual(['ecf']);
  expect(s.coins).toBe(50_000 - wrong.cost);
  expect(s.toast?.text).toMatch(/^Not that/);
  const right = issueOf('ecf').fixes.find(f => f.right)!;
  const points = s.points;
  s = act(s, { type: 'animalFix', issue: 'ecf', fix: right.id });
  expect(lifeOf(s.life).issues).toHaveLength(0);
  expect(s.points).toBe(points + 20);
  // left untreated, East Coast fever kills after three days
  const left = inCare({ day: 6, issues: [{ id: 'ecf', since: 2 }] });
  const night = animalNight(left, 'test');
  expect(tankOf(night.state.tank).herd.cows).toBe(1);
  expect(night.events.some(e => e.kind === 'death')).toBe(true);
});

test('missed care costs health at night; full care brings it back; prevention keeps a disease away', () => {
  const s = inCare();
  const missed = animalNight(s, 'a');
  const h0 = LIFE.health.start;
  expect(lifeOf(missed.state.life).health.cows).toBe(h0 - LIFE.health.missFeed - LIFE.health.missWater);
  let cared = s;
  for (const id of ['cowFeed', 'cowWater', 'milk', 'henFeed', 'henWater', 'eggs'] as const) cared = act(cared, { type: 'animalCare', id });
  expect(lifeOf(animalNight(cared, 'a').state.life).health.cows).toBe(Math.min(100, h0 + LIFE.health.recover));
  // the tick spray
  const sprayed = act(s, { type: 'animalPrevent', id: 'dip' });
  expect(lifeOf(sprayed.life).prevent.dip).toBe(2 + 7 - 1);
  expect(act(sprayed, { type: 'animalPrevent', id: 'dip' }).toast?.text).toMatch(/still covered/);
});

test('theft: protection cuts the chance (measures multiply), a shut coop keeps the hens, the watchman is paid each night', () => {
  // cuts multiply and never pass 95%
  expect(cutFor('cows', ['fence', 'tags'])).toBeCloseTo(1 - (1 - 0.4) * (1 - 0.45), 6);
  expect(cutFor('cows', MEASURES.map(m => m.id))).toBeLessThanOrEqual(0.95);
  const open = inCare({}, {});
  const hens0 = exposure(open, 0).find(x => x.target === 'hens')!;
  const shut = inCare({ coop: 'secure', done: { closeCoop: 2 } }, { security: { owned: ['dog', 'light'], hired: ['watchman'] } });
  const hens1 = exposure(shut, 0).find(x => x.target === 'hens')!;
  expect(hens1.chance).toBeLessThan(hens0.chance / 10);
  // the watchman's pay and the dog's food come off each night
  const r = theftNight(shut, 'n', 0, day);
  expect(r.paid).toBe(measureOf('watchman').nightly! + measureOf('dog').nightly!);
  expect(r.state.coins).toBe(shut.coins - r.paid);
  // no money: the watchman does not come
  const broke = theftNight({ ...shut, coins: 0 }, 'n', 0, day);
  expect(securityOf(broke.state.security).hired).not.toContain('watchman');
  // ripe maize is at risk from day 5 of a cycle only
  const t: Trial = { ...newTrial(2, false, COMMON_PLAN), phase: 'growing', clock: 'fast', planted: 0, day: 5 };
  const g = inCare({}, { trial: t });
  expect(exposure(g, 3).find(x => x.target === 'crops')!.at).toBeNull();
  expect(exposure(g, 5).find(x => x.target === 'crops')!.chance).toBeGreaterThan(0);
  expect(exposure(g, 7).find(x => x.target === 'crops')!.base).toBeGreaterThan(exposure(g, 5).find(x => x.target === 'crops')!.base);
});

test('theft happens: over many nights an unprotected farm loses hens, and a protected one far fewer', () => {
  let lostOpen = 0;
  let lostSafe = 0;
  for (let n = 0; n < 200; n++) {
    const a = theftNight(inCare({ day: 2 + n }, { tank: { ...tankOf(undefined), herd: { cows: 2, hens: 40 } } }), `x:${n}`, 0, day);
    lostOpen += 40 - tankOf(a.state.tank).herd.hens;
    const b = theftNight(inCare({ day: 2 + n, coop: 'secure', done: { closeCoop: 2 + n } }, { tank: { ...tankOf(undefined), herd: { cows: 2, hens: 40 } }, security: { owned: ['dog', 'fence', 'light', 'watch'] } }), `x:${n}`, 0, day);
    lostSafe += 40 - tankOf(b.state.tank).herd.hens;
  }
  expect(lostOpen).toBeGreaterThan(20);
  expect(lostSafe).toBeLessThan(lostOpen / 4);
});

test('theft across the game: the six farms’ harvest, the classic season’s store, cash and the shed', () => {
  // the share thieves cut from a farm comes off its bags and income at harvest
  const t: Trial = { ...newTrial(2, false, COMMON_PLAN), phase: 'growing', clock: 'fast', planted: 0, day: 7 };
  const results = t.plans.map((_, i) => harvestFarm(t, i));
  const less = harvestLessTheft(results, [0.1]);
  expect(less.results[0].income).toBe(results[0].income - Math.round(results[0].income * 0.1));
  expect(less.results[1].income).toBe(results[1].income);
  const robbed = act(inCare({}, { trial: t, security: { crops: { cycle: 2, share: [0.1] } } }), { type: 'trialHarvest' });
  const clean = act(inCare({}, { trial: t }), { type: 'trialHarvest' });
  expect(clean.coins - robbed.coins).toBe(less.value);
  expect(robbed.toast?.text).toMatch(/stolen from the field/);
  // the classic season: maize in home storage loses more to theft than in the co-op warehouse
  const stored = inCare({}, { stage: 6, harvested: { bags: 150, quality: 4 }, storage: 'home' });
  expect(saleQuote(stored, null).stolen).toBe(Math.round(150 * STORE_THEFT.home));
  expect(saleQuote({ ...stored, storage: 'coop' }, null).stolen).toBeLessThan(saleQuote(stored, null).stolen);
  expect(saleQuote({ ...stored, security: { owned: ['locks'] } }, null).stolen).toBeLessThan(saleQuote(stored, null).stolen);
  // money from a sale stays at home that night; mobile money keeps it safe
  const sold = act(inCare({}, { trial: t }), { type: 'trialHarvest' });
  expect(securityOf(sold.security).cash).toBeGreaterThan(0);
  expect(exposure(sold, 0).find(x => x.target === 'cash')!.chance).toBeGreaterThan(exposure({ ...sold, security: { ...securityOf(sold.security), owned: ['mpesa'] } }, 0).find(x => x.target === 'cash')!.chance * 5);
  // tools in the shed are at risk; padlocks cut it
  const tools = inCare({}, { inventory: ['hoe', 'spade'] });
  expect(exposure(tools, 0).find(x => x.target === 'tools')!.at).toMatch(/2 tools/);
  expect(cutFor('tools', ['locks'])).toBe(0.75);
});

test('the herd is bought and sold at a price; the night reports a theft in the morning', () => {
  let s = inCare();
  s = act(s, { type: 'herdBuy', group: 'cows', n: 1 });
  expect(tankOf(s.tank).herd.cows).toBe(3);
  expect(s.coins).toBe(50_000 - LIFE.price.cow);
  s = act(s, { type: 'herdBuy', group: 'cows', n: -1 });
  expect(s.coins).toBe(50_000 - LIFE.price.cow + Math.round(LIFE.price.cow * LIFE.price.sellShare));
  expect(act({ ...s, coins: 10 }, { type: 'herdBuy', group: 'cows', n: 1 }).toast?.text).toMatch(/costs/);
  expect(tankOf(s.tank).herd.cows).toBeLessThanOrEqual(WATER.herd.maxCows);
  // nights until a theft comes: the morning dialog lists it
  let g = inCare({ date: '2026-11-15' }, { tank: { ...tankOf(undefined), herd: { cows: 2, hens: 40 } } });
  let found = false;
  for (let n = 16; n < 60 && !found; n++) {
    day = `2026-11-${String(n % 30 || 30).padStart(2, '0')}`;
    if (n > 30) day = `2026-12-${String(n - 30).padStart(2, '0')}`;
    g = act({ ...g, success: null }, { type: 'climateTick' });
    found = g.success?.kind === 'night' && g.success.events.some(e => e.kind === 'theft' || e.kind === 'predator');
  }
  expect(found).toBe(true);
  expect(securityOf(g.security).reports.length).toBeGreaterThan(0);
  day = '2026-11-15';
});

test('addresses: the animals’ and security pages have their own', () => {
  const s = inCare();
  expect(routeTo(s, '#/animals/coop')).toEqual([{ type: 'open', modal: { kind: 'animals', tab: 'coop' } }]);
  expect(routeTo(s, '#/security/risks')).toEqual([{ type: 'open', modal: { kind: 'security', tab: 'risk' } }]);
  expect(routeTo(s, '#/security/nope')[0]).toMatchObject({ type: 'toast' });
});

test('in the game: ANIMALS opens the day’s jobs, a job is done, the coop is built; SECURITY hires a watchman', async ({ page }) => {
  await boot(page);
  await page.evaluate(() => {
    const L = (window as unknown as Win).__lima;
    L.jump({ view: 'classic', viewPicked: true, coins: 20000, life: { day: 2, started: 2, date: new Date().toISOString().slice(0, 10) } });
  });
  await page.getByRole('button', { name: /^Animals:/ }).click();
  await expect(page.getByRole('dialog', { name: 'Animals' })).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.location.hash)).toBe('#/animals/today');
  await page.getByRole('button', { name: /^Feed the cows for/ }).click();
  await expect(page.getByLabel('Feed the cows: done today')).toBeVisible();
  // the coop: every option shows a real photo of one, with its size, before it is chosen
  await page.getByRole('button', { name: 'Coop', exact: true }).click();
  await expect(page.locator('.lv-option .lv-photo img')).toHaveCount(5);
  await expect(page.locator('[data-option="basic"] .lv-size')).toHaveText(/3 × 2 m/);
  await expect(page.locator('[data-option="basic"] .rr-credit')).toContainText('CC BY-SA');
  // the sidebar foot: the checks button on one line, fully in view
  const foot = await page.locator('.lv-foot .ck-link').evaluate(b => ({ h: b.getBoundingClientRect().height, fits: b.scrollWidth <= b.clientWidth }));
  expect(foot.fits).toBe(true);
  expect(foot.h).toBeLessThan(40);
  await page.getByRole('button', { name: /^Build the simple coop/ }).click();
  // built by hand: the hammer mini-game
  await playTiming(page, 'Finish the coop');
  await expect(page.locator('.lv-option.is-on')).toContainText('Simple coop');
  expect(lifeOf((await state(page)).life).coop).toBe('basic');
  // a problem by its signs, and the fix
  await page.evaluate(() => {
    const L = (window as unknown as Win).__lima;
    L.jump({ view: 'classic', viewPicked: true, coins: 20000, life: { day: 3, started: 2, date: new Date().toISOString().slice(0, 10), issues: [{ id: 'mastitis', since: 3 }] }, modal: { kind: 'animals', tab: 'health' } });
  });
  await expect(page.locator('.lv-signs')).toContainText('udder');
  await page.getByRole('button', { name: /tube of mastitis medicine/ }).click();
  await expect(page.locator('.lv-issue')).toHaveCount(0);
  // security: hire the watchman
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: /^Security:/ }).click();
  await page.getByRole('button', { name: /^Hire a night watchman/ }).click();
  expect(securityOf((await state(page)).security).hired).toContain('watchman');
  await page.getByRole('button', { name: 'Risks tonight', exact: true }).click();
  await expect(page.locator('.lv-table')).toContainText('Cows');
});

test('examining a sick cow up close: the film visits each sign in order, then the fix is chosen beside them', async ({ page }) => {
  await boot(page);
  await page.evaluate(() => {
    const L = (window as unknown as Win).__lima;
    L.jump({ view: 'classic', viewPicked: true, coins: 20000, life: { day: 6, started: 2, date: new Date().toISOString().slice(0, 10), issues: [{ id: 'ecf', since: 4 }] }, modal: { kind: 'animals', tab: 'health' } });
  });
  await page.getByRole('button', { name: 'Examine the cow up close' }).click();
  const exam = page.getByRole('dialog', { name: 'Examine the cow' });
  await expect(exam).toBeVisible();
  // the standard parts to check; one that shows nothing says what healthy looks like
  await exam.getByRole('button', { name: 'Udder', exact: true }).click();
  await expect(exam.locator('.ex-caption')).toContainText('Nothing wrong here');
  await exam.getByRole('button', { name: 'Whole cow', exact: true }).click();
  await exam.getByRole('button', { name: 'Ears & neck', exact: true }).click();
  await expect(exam.locator('.ex-caption')).toContainText('swollen lump under the ear');
  // the examination: six signs, head to tail, then her feed, each tapped on the cow where the hint points
  await exam.getByRole('button', { name: /Examination/ }).click();
  const titles = ['Tears down her face', 'A runny nose', 'A swollen lump under the ear', 'Fast breathing', 'A high fever', 'She will not eat'];
  for (const [i, t] of titles.entries()) {
    await exam.locator('.ex-hunt').waitFor();
    await exam.locator('.ex-hit.is-next').click();
    await expect(exam.locator('.ex-kicker')).toContainText(`Step ${i + 1} of 6`);
    await expect(exam.locator('.ex-caption')).toContainText(t);
    if (t === 'A high fever') await expect(exam.locator('.ex-card')).toContainText('°C');
    if (t === 'She will not eat') await expect(exam.locator('.ex-days')).toContainText('Day 6');
    await exam.getByRole('button', { name: /^(Next|Finish) ›$/ }).click();
  }
  // the end: what was seen, numbered on the cow, and the choice
  await expect(exam.locator('.ex-list li')).toHaveCount(6);
  await expect(exam.locator('.ex-pin')).toHaveCount(6);
  await exam.getByRole('button', { name: /Give the antibiotic/ }).click();
  await expect(exam.locator('.lv-wrong')).toContainText('Not that');
  await exam.getByRole('button', { name: /Call the vet now/ }).click();
  // fixed: the examination closes with the problem, and Escape had not closed the Animals page
  await expect(exam).toHaveCount(0);
  await expect(page.getByRole('dialog', { name: 'Animals' })).toBeVisible();
  await expect(page.locator('.lv-issue')).toHaveCount(0);
});

test('the examination waits for a tap on each part the hint shows, and Escape closes only the examination', async ({ page }) => {
  await boot(page);
  await page.evaluate(() => {
    const L = (window as unknown as Win).__lima;
    L.jump({ view: 'classic', viewPicked: true, coins: 20000, life: { day: 5, started: 2, date: new Date().toISOString().slice(0, 10), issues: [{ id: 'mastitis', since: 5 }] }, modal: { kind: 'animals', tab: 'health' } });
  });
  await page.getByRole('button', { name: 'Examine the cow up close' }).click();
  await page.getByRole('button', { name: /Start the examination/ }).click();
  // the hint: a glowing ring and the 👆 on the udder, and its name on top of the list
  const hunt = page.locator('.ex-hunt');
  await expect(hunt).toContainText('Udder');
  await expect(page.locator('.ex-hit.is-next')).toHaveAttribute('data-part', 'udder');
  await expect(page.locator('.ex-hint')).toHaveCount(1);
  await expect(page.locator('.ex-hint .ex-hand image')).toHaveAttribute('href', /icons\/point-up\.svg$/);
  // nothing plays by itself; a tap on another part is not the examination's next one
  await page.waitForTimeout(2500);
  await expect(page.locator('.ex-caption')).toHaveCount(0);
  await page.locator('.ex-hit[data-part="eyes"]').click();
  await expect(hunt).toContainText('The red parts first');
  await page.locator('.ex-hit.is-next').click();
  await expect(page.locator('.ex-kicker')).toContainText('Step 1 of 2 · Udder');
  await page.getByRole('button', { name: 'Next ›' }).click();
  await expect(page.locator('.ex-hit.is-next')).toHaveAttribute('data-part', 'milk');
  await page.locator('.ex-hit.is-next').click();
  await expect(page.locator('.ex-kicker')).toContainText('Step 2 of 2 · Milk');
  await page.getByRole('button', { name: 'Finish ›' }).click();
  await expect(page.locator('.ex-side')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Examine the cow' })).toHaveCount(0);
  await expect(page.getByRole('dialog', { name: 'Animals' })).toBeVisible();
});

test('in the game on day 1: the Animals page sells the first milk and eggs', async ({ page }) => {
  await boot(page);
  await page.evaluate(() => {
    const L = (window as unknown as Win).__lima;
    L.jump({ view: 'classic', viewPicked: true, coins: 20000, life: { day: 1, date: new Date().toISOString().slice(0, 10), larder: { milk: 16, eggs: 12 } } });
  });
  await page.getByRole('button', { name: /^Animals:/ }).click();
  await expect(page.getByRole('group', { name: "The farm's first milk and eggs" })).toBeVisible();
  await page.getByRole('button', { name: /^Sell the first milk and eggs for/ }).click();
  await expect(page.getByRole('group', { name: "The farm's first milk and eggs" })).toHaveCount(0);
  const s = await state(page);
  expect(s.coins).toBe(20000 + Math.round(16 * LIFE.milk.price + 12 * LIFE.eggs.price));
});

test('a wrong fix says why and leaves the other fixes to pick, even when the problem came back after an earlier bout', async ({ page }) => {
  await boot(page);
  await page.evaluate(() => {
    const L = (window as unknown as Win).__lima;
    // mastitis was treated once before (a wrong try, then the tube): those tries belong to that bout
    L.jump({ view: 'classic', viewPicked: true, coins: 20000, life: { day: 12, started: 2, date: new Date().toISOString().slice(0, 10), issues: [{ id: 'mastitis', since: 11 }], tried: { mastitis: ['sell', 'tube'] } }, modal: { kind: 'animals', tab: 'health' } });
  });
  await page.getByRole('button', { name: 'Examine the cow up close' }).click();
  const exam = page.getByRole('dialog', { name: 'Examine the cow' });
  await exam.getByRole('button', { name: /Start the examination/ }).click();
  await exam.locator('.ex-hit.is-next').click();
  await exam.getByRole('button', { name: 'Next ›' }).click();
  await exam.locator('.ex-hit.is-next').click();
  await exam.getByRole('button', { name: 'Finish ›' }).click();
  const side = exam.locator('.ex-side');
  // a new bout: every fix open
  for (const b of await side.locator('.lv-fixes button').all()) await expect(b).toBeEnabled();
  await side.getByRole('button', { name: /Rub salt/ }).click();
  await expect(side.locator('.lv-wrong')).toContainText('it does not clear the infection');
  await expect(side.getByRole('button', { name: /Rub salt/ })).toBeDisabled();
  await expect(side.getByRole('button', { name: /Rub salt/ })).toContainText('tried');
  await expect(side.getByRole('button', { name: /Keep milking/ })).toBeEnabled();
  await side.getByRole('button', { name: /Keep milking/ }).click();
  await expect(side.getByRole('button', { name: /tube of mastitis medicine/ })).toBeEnabled();
  await side.getByRole('button', { name: /tube of mastitis medicine/ }).click();
  await expect(exam).toHaveCount(0);
  const l = lifeOf((await state(page)).life);
  expect(l.issues).toHaveLength(0);
  expect(l.tried.mastitis).toBeUndefined();
});

test('a problem that comes back starts with every fix open', () => {
  let s = inCare({ issues: [{ id: 'mastitis', since: 2 }] });
  s = act(s, { type: 'animalFix', issue: 'mastitis', fix: 'salt' });
  expect(lifeOf(s.life).tried.mastitis).toEqual(['salt']);
  s = act(s, { type: 'animalFix', issue: 'mastitis', fix: 'tube' });
  expect(lifeOf(s.life).tried.mastitis).toBeUndefined();
  // an old save's tries from an earlier bout count only after its right fix
  expect(triedNow({ tried: { mastitis: ['sell', 'tube', 'salt'] } }, 'mastitis')).toEqual(['salt']);
  expect(triedNow({ tried: { mastitis: ['sell', 'tube'] } }, 'mastitis')).toEqual([]);
});
