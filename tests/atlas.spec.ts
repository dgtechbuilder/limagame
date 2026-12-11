import { expect, test } from '@playwright/test';
import { boot, state, type Win } from './helpers';
import { SHELVES, subjectOf } from '../src/atlas/shelves';
import { ATLAS_FOR_TERM, SHELF_IDS } from '../src/atlas/links';
import { TERMS } from '../src/learn/glossary';
import { pathOf, routeTo } from '../src/route';
import { initialState, type GameState } from '../src/state';

/* The Farm atlas (src/atlas): Dean's Seed Atlas made into one learning tool for seeds, hand tools, machines, water and
   power, and animals: shelves of 3D subjects, numbered parts, cards, a lesson and two kinds of quiz. */

test('every shelf and subject is whole: views, parts, cards, a lesson and a quiz with right answers', () => {
  expect(SHELVES.map(s => s.id)).toEqual(SHELF_IDS);
  for (const shelf of SHELVES) {
    expect(shelf.subjects.length, shelf.id).toBeGreaterThan(0);
    for (const x of shelf.subjects) {
      expect(x.shelf, x.id).toBe(shelf.id);
      expect(x.id, x.id).toMatch(/^[a-z0-9-]+$/);
      expect(x.views.length, x.id).toBeGreaterThan(0);
      for (const v of x.views) {
        expect(v.markers.length, `${x.id}/${v.id}`).toBeGreaterThanOrEqual(3);
        expect(new Set(v.markers.map(m => m.id)).size, `${x.id}/${v.id} marker ids`).toBe(v.markers.length);
        for (const m of v.markers) expect(m.title && m.sub && m.detail && m.at.length === 3, `${x.id}/${m.id}`).toBeTruthy();
      }
      expect(x.blurb.length && x.facts.length && x.cards.length && x.lesson.length, x.id).toBeTruthy();
      expect(x.quiz.length, x.id).toBeGreaterThanOrEqual(2);
      for (const q of x.quiz) expect(q.answer >= 0 && q.answer < q.options.length, q.prompt).toBe(true);
    }
  }
  // the Seed Atlas's eight crops, three views each
  expect(SHELVES[0].subjects.map(s => s.id)).toEqual(['maize', 'bean', 'wheat', 'rice', 'sunflower', 'pea', 'soybean', 'cotton']);
  for (const s of SHELVES[0].subjects) expect(s.views.map(v => v.id)).toEqual(['whole', 'section', 'germinating']);
  // every Farm word that links here points at a real word and a real subject
  for (const [term, at] of Object.entries(ATLAS_FOR_TERM)) {
    expect(TERMS[term], term).toBeTruthy();
    expect(subjectOf(at.shelf, at.item), `${term} → ${at.shelf}/${at.item}`).toBeTruthy();
  }
});

test('atlas addresses: a shelf, a subject, and the default', () => {
  const s = { ...initialState, fs: { phase: 'done', at: 'first', opened: true } } as GameState;
  expect(pathOf({ ...s, modal: { kind: 'atlas', shelf: 'tools', item: 'hoe' } })).toBe('/atlas/tools/hoe');
  expect(pathOf({ ...s, modal: { kind: 'atlas' } })).toBe('/atlas/seeds');
  const opened = (path: string) => routeTo(s, path).find(a => a.type === 'open');
  expect(opened('/atlas/machines/tractor')).toMatchObject({ modal: { kind: 'atlas', shelf: 'machines', item: 'tractor' } });
  expect(opened('/atlas')).toMatchObject({ modal: { kind: 'atlas', shelf: 'seeds' } });
  expect(routeTo(s, '/atlas/boats').some(a => a.type === 'toast')).toBe(true);
});

test('a seed in 3D: tap its parts, change the view, answer a question and find a part on the model', async ({ page }) => {
  await boot(page);
  await page.goto('./?dev#/atlas/seeds');
  await expect(page.locator('.at-tile')).toHaveCount(8);
  await page.locator('.at-tile[data-subject="maize"]').click();
  await expect(page).toHaveURL(/#\/atlas\/seeds\/maize$/);
  const stage = page.locator('.at-stage[data-ready="whole"]');
  await expect(stage).toBeVisible({ timeout: 60_000 });
  // tapping a dot on the model opens that part's card
  await page.locator('.at-dot[data-marker="tip-cap"]').click();
  await expect(page.locator('.at-part.is-on')).toContainText('The point where the kernel was attached to the cob');
  // the cut-open view has its own parts
  await page.getByRole('button', { name: 'Longitudinal Section' }).click();
  await expect(page.locator('.at-stage[data-ready="section"]')).toBeVisible({ timeout: 60_000 });
  await page.locator('.at-part', { hasText: 'Scutellum' }).click();
  await expect(page.locator('.at-part.is-on')).toContainText('secretes enzymes');
  // About: facts and the Seed Atlas's cards; Lesson
  await page.locator('.at-tab', { hasText: 'About' }).click();
  await expect(page.locator('.at-card')).toHaveCount(6);
  await page.locator('.at-tab', { hasText: 'Lesson' }).click();
  await expect(page.locator('.at-lesson h4').first()).toHaveText('Introduction');
  // Quiz: the right answer is marked right and explained
  await page.locator('.at-tab', { hasText: 'Quiz' }).click();
  await page.locator('.at-option', { hasText: 'Endosperm' }).click();
  await expect(page.locator('.at-explain.is-right')).toContainText('Right.');
  // Find it on the model: tap the part it names
  await page.locator('.at-mode', { hasText: 'Find it on the model' }).click();
  const want = await page.locator('.at-stage[data-want]').getAttribute('data-want');
  await page.locator(`.at-dot[data-marker="${want}"]`).click();
  await expect(page.locator('.at-explain.is-right')).toContainText('Found it.');
  await expect(page.locator(`.at-dot[data-marker="${want}"]`)).toHaveClass(/is-right/);
  // Back goes to the shelf
  await page.getByRole('button', { name: /Back/ }).first().click();
  await expect(page).toHaveURL(/#\/atlas\/seeds$/);
});

test('tools, machines and animals are built in 3D; a Farm word opens its subject', async ({ page }) => {
  await boot(page);
  await page.goto('./?dev#/atlas/machines/tractor');
  await expect(page.locator('.at-stage[data-ready="front"]')).toBeVisible({ timeout: 60_000 });
  await expect(page.locator('.at-dot')).toHaveCount(11);
  await page.getByRole('button', { name: 'Hitch and PTO' }).click();
  await expect(page.locator('.at-stage[data-ready="back"]')).toBeVisible();
  await page.locator('.at-part', { hasText: 'PTO shaft' }).click();
  await expect(page.locator('.at-part.is-on')).toContainText('never step over a turning shaft');
  for (const path of ['animals/dairy-cow', 'water/solar-panel']) {
    await page.goto(`./?dev#/atlas/${path}`);
    await expect(page.locator('.at-stage[data-ready]')).toBeVisible({ timeout: 60_000 });
  }
  // the hoe's Farm word card offers it in 3D
  await page.goto('./?dev#/farm-words/tools');
  await expect(page.locator('.gl-atlas')).toBeVisible();
  await page.locator('.gl-word[data-term="hoe"]').click();
  await page.getByRole('button', { name: '🔎 See it in 3D' }).click();
  await expect(page).toHaveURL(/#\/atlas\/tools\/hoe$/);
  await expect(page.locator('.at-stage[data-ready="whole"]')).toBeVisible({ timeout: 60_000 });
  expect((await state(page)).modal).toEqual({ kind: 'atlas', shelf: 'tools', item: 'hoe' });
});

test('the atlas opens while farming, from the plant check of a crop, and from Farmer training', async ({ page }) => {
  await boot(page);
  await page.evaluate(() => (window as unknown as Win).__lima.jump({ fs: { phase: 'done', at: 'first', opened: true }, view: 'world', viewPicked: true }));
  // on the farm: the chip under the farmer's status
  await page.locator('.hud-atlas').click();
  await expect(page).toHaveURL(/#\/atlas\/seeds$/);
  await page.keyboard.press('Escape');
  // checking a crop: its seed in 3D
  await page.goto('./?dev#/farm-checks/beans');
  await page.getByRole('button', { name: /Learn Beans in 3D/ }).click();
  await expect(page).toHaveURL(/#\/atlas\/seeds\/bean$/);
  // the farmer class: study for it in the atlas
  await page.evaluate(() => (window as unknown as Win).__lima.dispatch({ type: 'open', modal: { kind: 'training' } }));
  await page.locator('.train-atlas').click();
  expect((await state(page)).modal).toEqual({ kind: 'atlas', shelf: 'seeds' });
});
