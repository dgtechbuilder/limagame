import { expect, test, type Page } from '@playwright/test';
import { boot, type Win } from './helpers';
import { shownOnFarm } from '../src/security/model';
import { SECURITY_SPOTS } from '../src/world/field';
import { COOP, COOP_BIN, FISH, HEN_FEED } from '../src/onsite/spots';
import { BUSH_SPOTS, ROCK_SPOTS } from '../src/tidy/model';

/* What keeps the farm safe, on the 3D farm (src/security, src/world): the guard dog and its kennel beside the
   farmhouse and the solar security light over the animal section's yard once bought, and the night watchman beside it
   on a night they are hired for. At night the security light shines and the watchman's torch is lit. Each stands
   clear of the spots the farmer works from, and of the bushes and rocks that turn up to be tidied. */

test('the farm shows the dog and the light once bought, and the watchman on a night they are hired', () => {
  expect(shownOnFarm({ security: undefined })).toEqual([]);
  expect(shownOnFarm({ security: { owned: ['dog'], hired: [] } })).toEqual(['dog']);
  expect(shownOnFarm({ security: { owned: ['light', 'locks', 'dog'], hired: ['watchman'] } })).toEqual(['dog', 'light', 'watchman']);
  // the watchman is hired, not bought; a bought fence or tags are not drawn here
  expect(shownOnFarm({ security: { owned: ['fence', 'tags'], hired: ['watchman'] } })).toEqual(['watchman']);
});

test('the kennel, the dog, the light and the watchman stand clear of the work spots, the bushes and the rocks', () => {
  const spots = [...Object.values(FISH), ...Object.values(COOP), COOP_BIN, HEN_FEED, ...BUSH_SPOTS.map(([x, z]) => ({ x, z })), ...ROCK_SPOTS.map(([x, z]) => ({ x, z }))];
  const room = { kennel: 1.2, dog: 0.75, light: 0.8, watchman: 0.8 };
  for (const [id, p] of Object.entries(SECURITY_SPOTS) as [keyof typeof room, { x: number; z: number }][]) {
    for (const s of spots) expect(Math.hypot(s.x - p.x, s.z - p.z), `${id} near (${s.x}, ${s.z})`).toBeGreaterThan(room[id]);
  }
});

type Shown = { parts: string[]; flood: boolean; torch: boolean };
const shown = (page: Page) => page.evaluate(() => ((window as unknown as Win).__limaWorld as unknown as { securityShown(): Shown }).securityShown());
const jump = (page: Page, patch: Record<string, unknown>) =>
  page.evaluate(p => {
    const L = (window as unknown as Win).__lima;
    L.jump({ ...L.state, ...p, settings: { ...L.state.settings, ...(p.settings as object) } } as never);
  }, patch);

test('on the farm: what is bought shows, the light and the torch glow at night, and the farmer still walks past them to the fish pond', async ({ page }) => {
  await boot(page);
  await page.evaluate(() => (window as unknown as Win).__lima.jump({ view: 'world', coins: 20_000, life: { day: 6, date: null, started: 2 }, settings: { ...(window as unknown as Win).__lima.state.settings, night: 'day' } } as never));
  await page.waitForFunction(() => !!(window as unknown as Win).__limaWorld);
  await page.evaluate(() => ((window as unknown as Win).__limaWorld!.speedScale = 4));
  await expect.poll(() => shown(page)).toEqual({ parts: [], flood: false, torch: false });

  // bought: the dog and the light; hired tonight: the watchman. By day nothing glows.
  await jump(page, { security: { owned: ['dog', 'light'], hired: ['watchman'] } });
  await expect.poll(() => shown(page)).toEqual({ parts: ['dog', 'light', 'watchman'], flood: false, torch: false });
  // at night the security light shines and the watchman's torch is lit
  await jump(page, { settings: { night: 'night' } });
  await expect.poll(() => shown(page)).toEqual({ parts: ['dog', 'light', 'watchman'], flood: true, torch: true });
  // the watchman sent home: the light still shines, the torch goes with them
  await jump(page, { security: { owned: ['dog', 'light'], hired: [] } });
  await expect.poll(() => shown(page)).toEqual({ parts: ['dog', 'light'], flood: true, torch: false });

  // the farmer still walks past them: to the pond's feeding spot (just in front of them) from the yard and from the
  // farmhouse's path, and from the farmhouse's path across to the pond's front
  const farmerAt = () => page.evaluate(() => (window as unknown as Win).__limaWorld!.farmerAt());
  const walks: [{ x: number; z: number }, { x: number; z: number }][] = [
    [{ x: 1.4, z: -12.4 }, FISH.feed],
    [{ x: 6.6, z: -13.4 }, FISH.feed],
    [{ x: 6.6, z: -13.4 }, FISH.front],
  ];
  for (const [from, to] of walks) {
    await page.evaluate(p => (window as unknown as Win).__limaWorld!.spawn(p.x, p.z), from);
    await page.evaluate(p => (window as unknown as Win).__limaWorld!.walkTo(p.x, p.z), to);
    await expect.poll(async () => { const f = await farmerAt(); return Math.hypot(f.x - to.x, f.z - to.z); }, { timeout: 30_000 }).toBeLessThan(0.3);
  }
});
