import { expect, test } from '@playwright/test';
import { boot, state, type Win } from './helpers';
import { initialState, reducer, type GameState } from '../src/state';
import { ISSUES, LIFE, PREVENT, issueOf } from '../src/livestock/config';
import { animalNight, animalsBadge, countOf, fishCareLeft, fishGrowth, issueRisk, lifeOf, preventCost } from '../src/livestock/model';
import { FINDINGS, PARTS } from '../src/livestock/exam';
import { FISH, fishOf, stockFish } from '../src/fish/model';
import { subjectFor, subjectOf } from '../src/inspect/subjects';
import { FISH_EARLY } from '../src/inspect/earlyFarm';
import { SCENE_LABEL, sceneOf } from '../src/security/NightScene';
import { jobFor, treatJob } from '../src/onsite/model';
import { TERMS } from '../src/learn/glossary';

/* Fish as farm animals, next to the cows and the hens (src/livestock with the pond's own model, src/fish): a health
   bar, the pond's daily care on Animals › Today, fish problems diagnosed by their signs on the fish exam and fixed
   by picking the right fix, pond salt to keep fungus away, nights that cost health and fish when care is missed,
   and fish netted for the farm gate once a day, like the eggs. */

const game = (patch: Partial<GameState> = {}): GameState => ({ ...initialState, onboarded: true, fs: { phase: 'done', at: 'first', opened: true }, farmer: { name: 'Wanjiku', look: 0 }, coins: 10_000, ...patch });
const onDay = (d: number, patch: Partial<GameState> = {}) => game({ life: { ...lifeOf(undefined), day: d, started: 2 }, ...patch });
const act = (s: GameState, ...as: Parameters<typeof reducer>[1][]) => as.reduce(reducer, s);
/** a farm on `day` with a stocked pond: `n` fish of `grams`, put in on day 2 */
const withFish = (day: number, n = FISH.stock, grams = 100, patch: Partial<GameState> = {}) => {
  const s = onDay(day, patch);
  const r = stockFish(undefined, n, 2, 1e9);
  if ('error' in r) throw new Error(r.error);
  return { ...s, fish: { ...r.f, grams } };
};

test('fish are a third group of animals: problems with signs, fixes and a lesson each, drawn on the fish exam', () => {
  const fish = ISSUES.filter(i => i.group === 'fish');
  expect(fish.map(i => i.id)).toEqual(['lowOxygen', 'fungus', 'strep', 'bloom', 'pondLeak']);
  const parts = new Set(subjectOf('fish').parts.map(p => p.id));
  expect(subjectOf('fish').parts).toBe(PARTS.fish);
  expect(subjectOf('fish').group).toBe('fish');
  expect(subjectFor('fish')).toBe('fish');
  for (const i of fish) {
    expect(i.fixes.filter(f => f.right), i.id).toHaveLength(1);
    expect(i.fixes.length, i.id).toBeGreaterThanOrEqual(3);
    for (const f of i.fixes) expect(f.lesson.length, `${i.id}:${f.id}`).toBeGreaterThan(20);
    expect(FINDINGS[i.id].length, i.id).toBeGreaterThanOrEqual(2);
    for (const f of FINDINGS[i.id]) expect(parts.has(f.part), `${i.id}:${f.part}`).toBe(true);
  }
  // the early signs a full check finds lead to the problems they grow into
  for (const e of FISH_EARLY.filter(x => x.leads)) expect(issueOf(e.leads!).group).toBe('fish');
  // the pond's care has its Farm words
  for (const t of ['fishPellets', 'secchi', 'birdNet']) expect(TERMS[t], t).toBeTruthy();
  expect(PREVENT.find(p => p.id === 'pondSalt')?.group).toBe('fish');
  expect(SCENE_LABEL.sickFish).toBeTruthy();
  expect(SCENE_LABEL.deadFish).toBeTruthy();
});

test('fingerlings are bought into an empty pond: it is made ready, the care opens, and a new school starts healthy', () => {
  let s = onDay(3, { life: { ...lifeOf(undefined), day: 3, started: 2, health: { cows: 90, hens: 90, fish: 30 }, issues: [{ id: 'strep', since: 1 }] } });
  expect(countOf(s, 'fish')).toBe(0);
  expect(fishCareLeft(s)).toEqual([]);
  const coins = s.coins;
  s = act(s, { type: 'fishStock', n: FISH.bag });
  const f = fishOf(s.fish);
  expect(f).toMatchObject({ stocked: 3, fish: FISH.bag, grams: FISH.startG });
  expect(coins - s.coins).toBe(FISH.bag * FISH.fingerling);
  expect(f.done).toEqual(expect.arrayContaining(['drain', 'lime', 'fill', 'screen', 'buy', 'float', 'release']));
  expect(f.learned).toEqual([]);
  expect(lifeOf(s.life).health.fish).toBe(LIFE.health.start);
  expect(lifeOf(s.life).issues).toEqual([]);
  expect(fishCareLeft(s)).toEqual(['feedAm', 'feedPm', 'water', 'net']);
  expect(animalsBadge(s)).toBeGreaterThanOrEqual(4);
  // more join the school (the average weight drops); the pond has a limit; the herd's buy goes to the pond
  s = { ...s, fish: { ...fishOf(s.fish), grams: 110 } };
  s = act(s, { type: 'herdBuy', group: 'fish', n: FISH.bag });
  expect(fishOf(s.fish)).toMatchObject({ fish: FISH.bag * 2, grams: 60 });
  expect(act({ ...s, fish: { ...fishOf(s.fish), fish: FISH.maxFish } }, { type: 'fishStock', n: 1 }).toast?.text).toMatch(/at most/);
});

test('a night: fed fish with their water checked stay well; missed care costs health, then fish', () => {
  const s = withFish(4);
  const h0 = LIFE.health.start;
  const missed = animalNight(s, 'a');
  expect(lifeOf(missed.state.life).health.fish).toBe(h0 - LIFE.health.missFeed - LIFE.health.missWater);
  let cared = act(s, { type: 'fishCare', id: 'feedAm' }, { type: 'fishCare', id: 'water' });
  expect(lifeOf(animalNight(cared, 'a').state.life).health.fish).toBe(Math.min(100, h0 + LIFE.health.recover));
  // weak fish die in the night: a tenth of the school, told with a dead-fish scene
  const weak = withFish(4, 200, 100, { life: { ...lifeOf(undefined), day: 4, started: 2, health: { cows: 90, hens: 90, fish: 30 } } });
  const n = animalNight(weak, 'b');
  expect(fishOf(n.state.fish).fish).toBe(180);
  expect(fishOf(n.state.fish).lost).toBe(20);
  const death = n.events.find(e => e.kind === 'death')!;
  expect(death.text).toMatch(/20 fish died/);
  expect(death.scene).toBe('deadFish');
  expect(sceneOf({ ...death, scene: undefined })).toBe('deadFish');
  // fish put in today have had no day to be cared for yet
  const fresh = withFish(4);
  const today = { ...fresh, fish: { ...fishOf(fresh.fish), stocked: 4 } };
  expect(lifeOf(animalNight(today, 'a').state.life).health.fish).toBe(Math.min(100, h0 + LIFE.health.recover));
});

test('fish problems: a wrong fix says why; the right one clears it; left untreated it kills; sick fish grow slowly', () => {
  let s = withFish(5, 300, 100, { life: { ...lifeOf(undefined), day: 5, started: 2, issues: [{ id: 'fungus', since: 4 }] } });
  expect(fishGrowth(s)).toBeLessThan(1);
  const before = fishOf(s.fish).grams;
  s = act(s, { type: 'fishCare', id: 'feedAm' });
  expect(fishOf(s.fish).grams - before).toBe(Math.round(FISH.perFeed * fishGrowth(s)));
  expect(s.toast?.text).toMatch(/sickly fish grow slowly/);
  s = act(s, { type: 'animalFix', issue: 'fungus', fix: 'antibiotic' });
  expect(s.toast?.text).toMatch(/^Not that: It is a fungus/);
  expect(lifeOf(s.life).issues.map(i => i.id)).toEqual(['fungus']);
  s = act(s, { type: 'animalFix', issue: 'fungus', fix: 'salt' });
  expect(lifeOf(s.life).issues).toEqual([]);
  expect(fishGrowth(s)).toBe(1);
  // strep left two days kills a share of the school
  const left = withFish(6, 300, 100, { life: { ...lifeOf(undefined), day: 6, started: 2, issues: [{ id: 'strep', since: 4 }] } });
  const night = animalNight(left, 'x');
  expect(night.events.find(e => e.kind === 'death')?.text).toMatch(/Strep \(streptococcus\) was left untreated: 45 fish died/);
  // the right fix is given by hand at the pond
  expect(treatJob('pondLeak', 'clay').where).toBe('the fish pond');
  // a leaking pond is topped up from the tank
  expect(issueOf('pondLeak').water).toBe(250);
});

test('the pond’s water left unchecked makes low oxygen likelier; salt keeps fungus away and is priced by the fish', () => {
  const s = withFish(6);
  const checked = act(s, { type: 'fishCare', id: 'water' }, { type: 'fishCare', id: 'feedAm' });
  const unchecked = { ...s, fish: { ...fishOf(s.fish), care: { water: 2 } } };
  expect(issueRisk(unchecked, 'fish').chance).toBeGreaterThan(issueRisk(checked, 'fish').chance);
  expect(issueRisk(unchecked, 'fish').why.join(' ')).toMatch(/water is not checked/);
  expect(preventCost(s, 'pondSalt')).toBe(Math.round(FISH.stock * 0.05));
  const salted = act(s, { type: 'animalPrevent', id: 'pondSalt' });
  expect(lifeOf(salted.life).prevent.pondSalt).toBe(6 + 14 - 1);
  expect(jobFor(salted, { type: 'animalPrevent', id: 'pondSalt' })?.where).toBe('the fish pond');
  // over many nights, problems come to the fish too, each told with a sick-fish scene
  let seen = 0;
  for (let i = 0; i < 60; i++) {
    const n = animalNight(unchecked, `seed${i}`);
    const e = n.events.find(x => x.kind === 'issue' && x.scene === 'sickFish');
    if (e) seen++;
  }
  expect(seen).toBeGreaterThan(5);
});

test('fish are netted for the farm gate once a day from 200 g, like collecting the eggs', () => {
  let s = withFish(7, 300, 150);
  s = act(s, { type: 'fishNet' });
  expect(s.toast?.text).toMatch(/Not yet: the fish are 150 g/);
  s = withFish(7, 300, 240);
  const coins = s.coins;
  s = act(s, { type: 'fishNet' });
  const kg = Math.round((LIFE.fishCatch.most * 240) / 100) / 10;
  expect(fishOf(s.fish).fish).toBe(300 - LIFE.fishCatch.most);
  expect(s.coins - coins).toBe(Math.round(kg * FISH.pricePerKg));
  expect(lifeOf(s.life).today.fish).toBe(kg);
  expect(act(s, { type: 'fishNet' }).toast?.text).toMatch(/today already/);
});

test('in the game: Animals shows the fish beside the cows and hens, their care, and a fish problem to examine', async ({ page }) => {
  await boot(page);
  await page.evaluate(() => {
    const L = (window as unknown as Win).__lima;
    const date = new Date().toISOString().slice(0, 10);
    L.jump({
      view: 'classic',
      viewPicked: true,
      coins: 20000,
      life: { day: 6, started: 2, date, issues: [{ id: 'strep', since: 6 }] },
      fish: { cycle: 1, done: ['drain', 'lime', 'fill', 'screen', 'buy', 'float', 'release'], learned: [], stocked: 3, fish: 300, grams: 210, care: { water: 5, net: 5 }, lost: 0, harvests: [] },
      modal: { kind: 'animals', tab: 'today' },
    });
  });
  const jobs = page.getByLabel("The fish's jobs");
  await expect(jobs).toContainText('210 g each');
  await expect(page.locator('.cl-tile').filter({ hasText: 'Fish · 300' })).toBeVisible();
  await page.screenshot({ path: 'test-results/fish-animals-today.png' });
  await jobs.getByRole('button', { name: /^Fish: Morning feed/ }).click();
  await expect(jobs.locator('.lv-job').first()).toContainText('Done');
  await jobs.getByRole('button', { name: /^Net 12 fish/ }).click();
  expect(fishOf((await state(page)).fish).fish).toBe(288);
  await page.getByRole('button', { name: 'Health' }).click();
  await expect(page.getByRole('button', { name: /Examine the fish/ }).first()).toBeVisible();
  await page.screenshot({ path: 'test-results/fish-animals-health.png' });
  await page.getByRole('button', { name: 'Examine the fish up close' }).click();
  const exam = page.getByRole('dialog', { name: 'Examine the fish' });
  await exam.getByRole('button', { name: /Start the examination/ }).click();
  for (let i = 0; i < 4; i++) {
    await exam.locator('.ex-hit.is-next').click();
    if (i === 1) await page.screenshot({ path: 'test-results/fish-animals-exam.png' });
    await exam.getByRole('button', { name: i < 3 ? 'Next ›' : 'Finish ›' }).click();
  }
  const side = exam.locator('.ex-side');
  await side.getByRole('button', { name: /Stock more fingerlings/ }).click();
  await expect(side.locator('.lv-wrong')).toContainText('crowding is what let it in');
  await page.waitForTimeout(800);
  await page.screenshot({ path: 'test-results/fish-animals-fix.png' });
  await side.getByRole('button', { name: /county fisheries officer/ }).click();
  await expect(exam).toHaveCount(0);
  expect(lifeOf((await state(page)).life).issues).toHaveLength(0);
});
