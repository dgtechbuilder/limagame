import { expect, test } from '@playwright/test';
import { baseHazard, CHECK_DAYS, COMMON_PLAN, newTrial, type Forecast, type Plan, type Trial, type TrialHazard } from '../src/trials/model';
import { chainsOf, seasonChances } from '../src/trials/chains';
import { boot } from './helpers';

/* What leads to what (src/trials/chains.ts): the view shows the odds the farms really draw with. */

const PLANS: Plan[] = [
  COMMON_PLAN,
  { ...COMMON_PLAN, land: 'mulch', water: 20, pest: 'spray' },
  { ...COMMON_PLAN, land: 'slash', water: 50 },
  { ...COMMON_PLAN, land: 'tractor', pest: 'scout', harvest: 'late', date: 'late' },
];

test('the chances shown match what the farms draw over thousands of cycles', () => {
  for (const forecast of ['dry', 'normal', 'wet'] as Forecast[]) {
    const n = 3000;
    const t: Trial = { ...newTrial(2, false, COMMON_PLAN), forecast, plans: PLANS, crops: ['maize', 'maize', 'maize', 'kale'] };
    PLANS.forEach((_, farm) => {
      const seen: Partial<Record<TrialHazard, number>> = {};
      for (let c = 1; c <= n; c++) {
        const got = new Set<TrialHazard>();
        for (let d = 1; d <= CHECK_DAYS; d++) got.add(baseHazard({ ...t, cycle: c }, farm, d));
        got.forEach(h => (seen[h] = (seen[h] ?? 0) + 1));
      }
      for (const chain of chainsOf(t, farm)) for (const l of chain.leads) expect(Math.abs(l.chance - (seen[l.hazard] ?? 0) / n), `${forecast}, farm ${farm + 1}, ${l.hazard}`).toBeLessThan(0.035);
    });
  }
});

test('the same choice in the same season reads the same word on every farm', () => {
  for (const forecast of ['dry', 'normal', 'wet'] as Forecast[]) {
    const t: Trial = { ...newTrial(2, false, COMMON_PLAN), forecast, plans: PLANS.concat({ ...COMMON_PLAN, land: 'slash' }, { ...COMMON_PLAN, pest: 'spray' }), crops: undefined };
    const words = new Map<string, string>();
    t.plans.forEach((_, farm) => {
      for (const c of chainsOf(t, farm))
        for (const l of c.leads) {
          const key = `${c.cause} ${c.choice} ${l.hazard}`;
          expect(l.risk, `${forecast}, ${key}`).toBe(words.get(key) ?? l.risk);
          words.set(key, l.risk);
        }
    });
    if (forecast === 'dry') expect(words.get('water Rain only drought')).toBe('high');
    expect(words.get('cover Slash and clear weeds')).toBe('high');
    expect(words.get('cover Mulch, no dig weeds')).toBe('some');
  }
});

test('mulch, watering and spraying each lower their own problems', () => {
  const at = (p: Plan, f: Forecast = 'normal') => seasonChances({ ...newTrial(2, false, COMMON_PLAN), forecast: f, plans: [p], crops: ['maize'] }, 0);
  const plain = at(COMMON_PLAN, 'wet');
  const mulch = at({ ...COMMON_PLAN, land: 'mulch' }, 'wet');
  expect(mulch.weeds!).toBeLessThan(plain.weeds!);
  expect(mulch.erosion!).toBeLessThan(plain.erosion!);
  expect(at({ ...COMMON_PLAN, water: 20 }).drought!).toBeLessThan(at(COMMON_PLAN).drought!);
  expect(at({ ...COMMON_PLAN, pest: 'spray' }).armyworm ?? 0).toBe(0);
});

test('while planning, a box opens that choice; the first guided planting does not show the view', async ({ page }) => {
  await boot(page);
  const open = (guided: boolean) =>
    page.evaluate(
      ([g, trial]) => {
        const w = window as any;
        w.__lima.jump({ coins: 5000, trial, trialsOpen: true, trialHistory: g ? [] : w.__lima.state.trialHistory });
      },
      [guided, { ...newTrial(guided ? 1 : 2, guided, COMMON_PLAN), forecast: 'wet' }] as const,
    );
  await open(true);
  await expect(page.locator('.tr-foot')).toBeVisible();
  await expect(page.getByRole('button', { name: 'What leads to what' })).toHaveCount(0);
  await open(false);
  await page.getByRole('button', { name: 'What leads to what' }).click();
  const card = page.getByRole('dialog', { name: 'What leads to what' });
  await expect(card.locator('.trc-cell').first()).toBeVisible();
  await page.waitForTimeout(400);
  await page.screenshot({ path: 'test-results/causes.png' });
  // nothing runs off the card or the stage
  const box = (await card.locator('.tr-card').boundingBox())!;
  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(box.y + box.height).toBeLessThanOrEqual(402);
  const cell = card.getByRole('button', { name: /^Farm 2, Hand hoe/ });
  const before = await cell.getAttribute('aria-label');
  await cell.click();
  await page.getByRole('dialog', { name: 'Farm 2: Land prep' }).getByRole('button', { name: /Mulch, no dig|Slash and clear/ }).first().click();
  await expect(card.getByRole('button', { name: /^Farm 2, (Mulch|Slash)/ })).toBeVisible();
  expect(before).toContain('Weeds');
  await page.keyboard.press('Escape');
  await expect(card).toHaveCount(0);
  await expect(page.locator('.tr-foot')).toBeVisible();
});
test('the round’s end names the nearest badge with its real count, never a daily one', async ({ page }) => {
  await boot(page);
  await page.evaluate(() => {
    const w = window as any;
    const s = w.__lima.state;
    w.__lima.jump({ fs: { ...s.fs, phase: 'done' }, ach: { ...s.ach, days: 6, stats: { ...s.ach.stats, roundsRight: 21, drives: 1 }, won: { ...s.ach.won, 'rounds-bronze': { date: '2026-01-01', claimed: true } } } });
    w.__lima.dispatch({ type: 'rounds', open: true, view: 'summary' });
  });
  const line = page.locator('.ach-nearest');
  await expect(line).toBeVisible();
  await page.waitForTimeout(5500);
  await page.screenshot({ path: 'test-results/nearest.png' });
  await expect(line).toContainText('Keen scout');
  await expect(line).toContainText('21 / 25');
  const card = (await page.locator('.rr-summary').boundingBox())!;
  expect(card.y).toBeGreaterThanOrEqual(0);
  expect(card.y + card.height).toBeLessThanOrEqual(402);
});
