import { expect, test, type Page } from '@playwright/test';
import { type Win } from './helpers';

/* Sentry crash reports (src/monitoring): the play-tests never send to Sentry. The test sink ('lima-sentry-test') turns
   reporting on and keeps every report on the page instead, in window.__limaSentry, after the same clean-up as a real
   report. */

type Report = {
  release?: string;
  user?: unknown;
  request?: { url?: string; query_string?: unknown };
  tags?: Record<string, string>;
  exception?: { values?: { value?: string }[] };
  breadcrumbs?: { category?: string }[];
};
const reports = (page: Page) => page.evaluate(() => ((window as unknown as { __limaSentry?: Report[] }).__limaSentry ?? []) as Report[]);

async function boot(page: Page, sink: boolean, query = '') {
  await page.goto('./?dev');
  await page.evaluate(on => {
    window.localStorage.clear();
    if (on) window.localStorage.setItem('lima-sentry-test', '1');
  }, sink);
  await page.goto(`./?dev${query}`);
  await page.waitForFunction(() => !!(window as unknown as Win).__lima);
}

test('an error is reported with the version and screen, and nothing about the player', async ({ page }) => {
  await boot(page, true, '&cohort=ABC123#/settings');
  const code = '0b5f3c2e-1a2b-4c3d-8e9f-0123456789ab';
  await page.evaluate(c => {
    console.log('a console line that stays on the phone');
    setTimeout(() => {
      throw new Error(`farm broke for ${c}`);
    });
  }, code);

  await expect.poll(async () => (await reports(page)).length, { timeout: 15_000 }).toBeGreaterThan(0);
  const r = (await reports(page))[0];
  expect(r.release).toMatch(/^temolima@/);
  expect(r.user).toBeUndefined();
  expect(r.request?.url ?? '').not.toMatch(/[?#]/);
  expect(r.request?.query_string).toBeUndefined();
  expect(r.tags?.online).toBe('yes');
  // the screen's first word only (a new player may be sent to the first session instead)
  expect(r.tags?.screen).toMatch(/^[\w-]+$/);
  const text = JSON.stringify(r);
  expect(text).not.toContain(code);
  expect(text).not.toContain('ABC123');
  expect(r.exception?.values?.[0]?.value).toContain('[code]');
  expect((r.breadcrumbs ?? []).some(b => b.category === 'console')).toBe(false);
});

test('reporting is off in development and design review', async ({ page }) => {
  await boot(page, false);
  await page.evaluate(() =>
    setTimeout(() => {
      throw new Error('not reported');
    }),
  );
  await page.waitForTimeout(3000);
  expect(await reports(page)).toEqual([]);
  // design review switches it off even with the test sink
  await boot(page, true, '&review');
  await page.waitForTimeout(3000);
  expect(await page.evaluate(() => (window as unknown as { __limaSentry?: unknown }).__limaSentry)).toBeUndefined();
});
