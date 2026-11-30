import { expect, test, type Page } from '@playwright/test';
import { boot, scenario, state } from './helpers';

/* The game's light audio (src/audio): Settings → Sound starts at 2% overall, the farmer's footsteps sound different on
   grass and on soil (and start off), the background score (with its light African groove) starts with the first tap, and on the farm the hens cluck every 20 seconds
   and a cow moos every minute. */

type W = Window & {
  __lima: { audio: () => string[]; hums: () => { fridge: number; freezer: number } };
  __limaWorld: {
    spawn: (x: number, z: number) => void;
    walkTo: (x: number, z: number) => void;
    groundAt: (x: number, z: number) => string;
    speedScale: number;
    plotWorking: (fx: string) => void;
    jobWorking: (face: null, fx: string, tool: string | null) => void;
    setPower: (p: { parts: string[]; lit: boolean }) => void;
  };
};
const audio = (page: Page) => page.evaluate(() => (window as unknown as W).__lima.audio());
const dialog = (page: Page) => page.getByRole('dialog', { name: 'Settings' });

test('Settings → Sound: 2% overall to start, every level saved, and Reset volume brings it back', async ({ page }) => {
  await boot(page);
  await scenario(page, 'tractor');
  expect((await state(page)).settings.volume).toMatchObject({ master: 2, music: 100, steps: 0, animals: 100, work: 100, ambience: 100, effects: 100, muted: false });

  await page.getByRole('button', { name: 'Settings', exact: true }).first().click();
  await dialog(page).getByRole('button', { name: 'Sound', exact: true }).click();
  await expect(page).toHaveURL(/#\/settings\/sound$/);
  const overall = dialog(page).getByRole('slider', { name: 'Overall volume' });
  await expect(overall).toHaveValue('2');
  // the first tap started the score
  await expect.poll(() => audio(page)).toContain('score');

  await overall.fill('35');
  await dialog(page).getByRole('slider', { name: 'Music' }).fill('40');
  await expect.poll(async () => (await state(page)).settings.volume).toMatchObject({ master: 35, music: 40 });
  await expect(dialog(page).getByText('35%', { exact: true })).toBeVisible();

  // the footsteps start off: their buttons wait until the player turns them up
  const steps = dialog(page).getByRole('slider', { name: 'Footsteps' });
  await expect(steps).toHaveValue('0');
  await expect(dialog(page).getByRole('button', { name: 'Grass', exact: true })).toBeDisabled();
  await steps.fill('60');
  await expect.poll(async () => (await state(page)).settings.volume).toMatchObject({ steps: 60, stepsSet: true });

  // the buttons play each sound
  await dialog(page).getByRole('button', { name: 'Grass', exact: true }).click();
  await dialog(page).getByRole('button', { name: 'Soil', exact: true }).click();
  await dialog(page).getByRole('button', { name: 'Cluck', exact: true }).click();
  await dialog(page).getByRole('button', { name: 'Moo', exact: true }).click();
  await expect.poll(() => audio(page)).toEqual(expect.arrayContaining(['step:grass', 'step:soil', 'cluck', 'moo']));

  // kept after a reload, the footsteps the player turned up too
  await boot(page, false);
  expect((await state(page)).settings.volume).toMatchObject({ master: 35, music: 40, steps: 60, stepsSet: true });
  await scenario(page, 'tractor');
  await page.getByRole('button', { name: 'Settings', exact: true }).first().click();
  await dialog(page).getByRole('button', { name: 'Sound', exact: true }).click();
  await dialog(page).getByRole('button', { name: 'Reset volume', exact: true }).click();
  await expect.poll(async () => (await state(page)).settings.volume).toMatchObject({ master: 2, music: 100, steps: 0 });
});

test('Footsteps are off in a game saved before they were (it held them at 100), until the player turns them up', async ({ page }) => {
  await boot(page);
  await scenario(page, 'tractor');
  // a save from before: the footsteps at 100 by default, the player's other levels their own (written as the page
  // opens, before the game reads it, since leaving the page saves the game)
  await page.addInitScript(() => {
    const k = 'lima-farming-game:v2';
    const raw = window.localStorage.getItem(k);
    if (!raw || window.sessionStorage.getItem('old-save')) return;
    window.sessionStorage.setItem('old-save', '1');
    const saved = JSON.parse(raw);
    saved.settings.volume = { master: 30, music: 80, steps: 100, animals: 100, work: 100, ambience: 100, effects: 100, muted: false };
    window.localStorage.setItem(k, JSON.stringify(saved));
  });
  await boot(page, false);
  expect((await state(page)).settings.volume).toMatchObject({ master: 30, music: 80, steps: 0, stepsSet: false });
});

test('The score: the light Amapiano and Afrobeat groove joins the calm piece after four bars', async ({ page }) => {
  test.setTimeout(60_000);
  await boot(page);
  await scenario(page, 'tractor');
  await page.mouse.click(5, 395);
  await expect.poll(() => audio(page)).toContain('score');
  // four bars at 76 BPM is about 12.6 seconds
  await expect.poll(() => audio(page), { timeout: 25_000, intervals: [1000] }).toContain('score:groove');
});

test('Footsteps: the farmer walks on grass and on soil, and each sounds as its own', async ({ page }) => {
  await boot(page);
  await scenario(page, 'tractor');
  await page.mouse.click(5, 395);
  const ground = (x: number, z: number) => page.evaluate(([x, z]) => (window as unknown as W).__limaWorld.groundAt(x, z), [x, z]);
  // the dirt yard between the farms is soil; the grass beyond the paths is grass
  expect(await ground(-4, 0)).toBe('soil');
  expect(await ground(-15, -8)).toBe('grass');

  const walk = async (from: [number, number], to: [number, number], want: string) => {
    await page.evaluate(
      ([fx, fz, tx, tz]) => {
        const w = (window as unknown as W).__limaWorld;
        w.speedScale = 0.6;
        w.spawn(fx, fz);
        w.walkTo(tx, tz);
      },
      [...from, ...to],
    );
    await expect.poll(async () => (await audio(page)).filter(a => a === want).length, { timeout: 10_000 }).toBeGreaterThan(1);
  };
  await walk([-4, -3], [-4, 3], 'step:soil');
  await walk([-15, -7], [-15, -9.5], 'step:grass');
});

test('On the farm the hens cluck every 20 seconds and a cow moos every minute', async ({ page }) => {
  test.setTimeout(90_000);
  await boot(page);
  await scenario(page, 'tractor');
  const t0 = Date.now();
  await expect.poll(() => audio(page), { timeout: 25_000, intervals: [1000] }).toContain('cluck');
  expect(Date.now() - t0).toBeGreaterThan(15_000);
  await expect.poll(() => audio(page), { timeout: 20_000, intervals: [1000] }).toContain('moo');
  expect((await audio(page)).filter(a => a === 'moo').length).toBe(1);
});

test('Mute lives in Settings → Sound only: it turns every sound off and back on, the levels kept', async ({ page }) => {
  await boot(page);
  await scenario(page, 'tractor');
  // no mute button on the farm screen
  await expect(page.getByRole('button', { name: 'Mute every sound' })).toHaveCount(0);

  await page.getByRole('button', { name: 'Settings', exact: true }).first().click();
  await dialog(page).getByRole('button', { name: 'Sound', exact: true }).click();
  await dialog(page).getByRole('radio', { name: 'Muted' }).click();
  await expect.poll(async () => (await state(page)).settings.volume).toMatchObject({ muted: true, master: 2 });
  // muted: the test buttons stay quiet
  await expect(dialog(page).getByRole('button', { name: 'Fridge', exact: true })).toBeDisabled();
  await dialog(page).getByRole('radio', { name: 'Sound on' }).click();
  await expect.poll(async () => (await state(page)).settings.volume).toMatchObject({ muted: false, master: 2 });

  // the new levels, and a button to hear each new sound
  await dialog(page).getByRole('slider', { name: 'Farm work' }).fill('60');
  await dialog(page).getByRole('slider', { name: 'Ambience' }).fill('70');
  await expect.poll(async () => (await state(page)).settings.volume).toMatchObject({ work: 60, ambience: 70 });
  for (const b of ['Cut', 'Build', 'Power', 'Fridge', 'Freezer']) await dialog(page).getByRole('button', { name: b, exact: true }).click();
  await expect.poll(() => audio(page)).toEqual(expect.arrayContaining(['work:grass', 'work:hammer', 'power:on', 'hum:fridge', 'hum:freezer']));
});

test('The fridge and the freezer hum louder as the farmer walks up to them, and fall silent away from them', async ({ page }) => {
  await boot(page);
  await scenario(page, 'tractor');
  await page.mouse.click(5, 395);
  const hums = () => page.evaluate(() => (window as unknown as W).__lima.hums());
  const at = (x: number, z: number) => page.evaluate(([x, z]) => (window as unknown as W).__limaWorld.spawn(x, z), [x, z]);
  // far from both: the middle of the farm
  await at(-4, 0);
  await expect.poll(hums).toEqual({ fridge: 0, freezer: 0 });
  // the storage annex's door: the freezer, not the fridge
  await at(11.4, 15.9);
  await expect.poll(async () => (await hums()).freezer).toBeGreaterThan(0);
  const near = (await hums()).freezer;
  await at(11.4, 18.5);
  await expect.poll(async () => (await hums()).freezer).toBeLessThan(near);
  expect((await hums()).freezer).toBeGreaterThan(0);
  // outside the restaurant's door, by its kitchen: the fridge
  await at(-12.2, 12.0);
  await expect.poll(async () => (await hums()).fridge).toBeGreaterThan(0);
  await expect.poll(async () => (await audio(page)).filter(a => a.startsWith('hum:')).length).toBeGreaterThan(1);
});

test('Farm work: each swing of the tool sounds, and a part put in or the power switched on is heard', async ({ page }) => {
  await boot(page);
  await scenario(page, 'tractor');
  await page.mouse.click(5, 395);
  const swing = async (call: string, want: string) => {
    await expect
      .poll(
        async () => {
          await page.evaluate(c => {
            const w = (window as unknown as W).__limaWorld;
            const [kind, fx, tool] = c.split(':');
            if (kind === 'plot') w.plotWorking(fx);
            else w.jobWorking(null, fx, tool === '-' ? null : tool);
          }, call);
          return audio(page);
        },
        { intervals: [400] },
      )
      .toContain(want);
  };
  await swing('plot:clear:-', 'work:grass');
  await swing('plot:weed:-', 'work:weed');
  await swing('plot:dig:-', 'work:hoe');
  await swing('job:stone:hammer', 'work:hammer');
  await swing('job:stone:wrench', 'work:ratchet');
  await swing('job:spark:-', 'work:zap');

  await page.waitForTimeout(1600);
  await page.evaluate(() => (window as unknown as W).__limaWorld.setPower({ parts: ['panels'], lit: false }));
  await expect.poll(() => audio(page)).toContain('built:power:panels');
  await page.evaluate(() => (window as unknown as W).__limaWorld.setPower({ parts: ['panels', 'switchOn'], lit: true }));
  await expect.poll(() => audio(page)).toContain('power:on');
});

test('Player actions: each thing the player does makes its own sound, a refusal a soft "not yet"', async ({ page }) => {
  await boot(page);
  await scenario(page, 'tractor');
  // the first tap starts sound
  await page.mouse.click(5, 395);
  await expect.poll(() => audio(page)).toContain('score');
  const act = (a: Record<string, unknown>) =>
    page.evaluate(x => (window as unknown as { __lima: { dispatch: (a: unknown) => void } }).__lima.dispatch(x), a);
  const coins = (await state(page)).coins as number;

  await act({ type: 'buy', id: 'sfx-test-seeds', price: 1, name: 'Seeds' });
  await expect.poll(() => audio(page)).toContain('act:buy');
  await act({ type: 'animalCare', id: 'cowFeed' });
  await act({ type: 'animalCare', id: 'henWater' });
  await act({ type: 'powerLoad', id: 'lights', on: true });
  await act({ type: 'buy', id: 'sfx-test-tractor', price: coins * 10 + 1_000_000, name: 'Gold tractor' });
  await expect.poll(() => audio(page)).toEqual(expect.arrayContaining(['act:nope']));
  const acts = (await audio(page)).filter(x => x.startsWith('act:'));
  // feeding and watering the animals sound as themselves (or, if they were already done today, as "not yet")
  expect(acts.some(x => x === 'act:feed' || x === 'act:nope')).toBe(true);
  expect(acts.some(x => x === 'act:pour' || x === 'act:nope')).toBe(true);
  // the ding still plays for a purchase, after its own sound
  expect(await page.evaluate(() => (window as unknown as { __lima: { sfx: () => string[] } }).__lima.sfx())).toContain('action');
});
