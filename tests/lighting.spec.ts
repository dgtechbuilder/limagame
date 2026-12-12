import { expect, test, type Page } from '@playwright/test';
import * as THREE from 'three';
import { DEFAULT_LIGHTING, LIGHTING_KEY, LIGHTING_LOOKS, getLighting, lightingOf, onLighting, reloadLighting, setLighting } from '../src/lighting/looks';
import { applyLook, fillLight, rimNow, rimPower, withRim, type RigBase } from '../src/lighting/three';
import { boot, scenario } from './helpers';

/* Lighting looks (src/lighting): the same four looks as every Kunta Content game, kept on the device under
   lima-lighting, Key light by default (the farm as it was always lit), and each one drawn by the 3D farm. */

/** A stand-in for the browser's localStorage, for the rules run outside a page. */
function fakeStorage() {
  const m = new Map<string, string>();
  const s = {
    getItem: (k: string) => (m.has(k) ? m.get(k)! : null),
    setItem: (k: string, v: string) => void m.set(k, String(v)),
    removeItem: (k: string) => void m.delete(k),
    clear: () => m.clear(),
  };
  Object.defineProperty(globalThis, 'localStorage', { value: s, configurable: true, writable: true });
  return s;
}

test('the four looks, in order, with the shared ids and labels', () => {
  expect(LIGHTING_LOOKS.map(l => l.id)).toEqual(['flat', 'key', 'rim', 'glow']);
  expect(LIGHTING_LOOKS.map(l => l.label)).toEqual(['Flat', 'Key light', 'Fill + rim', 'Glow + fog']);
  expect(DEFAULT_LIGHTING).toBe('key');
  expect(LIGHTING_KEY).toBe('lima-lighting');
  // the same parameter names in every look
  for (const l of LIGHTING_LOOKS) expect(Object.keys(l).sort()).toEqual(['ambient', 'body', 'fill', 'fog', 'glow', 'id', 'key', 'label', 'rim'].sort());
  // Key light changes nothing: every share of the scene's own light is 1, and it adds no fill, rim, glow or haze
  const key = LIGHTING_LOOKS[1];
  expect([key.ambient.intensity, key.key.intensity, key.key.shadowStrength, key.fog.near, key.fog.far]).toEqual([1, 1, 1, 1, 1]);
  expect([key.fill.intensity, key.rim.intensity, key.glow.strength, key.fog.mix]).toEqual([0, 0, 0, 0]);
  // Flat: no shading of any kind
  const flat = LIGHTING_LOOKS[0];
  expect(flat.ambient.even).toBe(true);
  expect([flat.key.intensity, flat.fill.intensity, flat.rim.intensity, flat.glow.strength, flat.fog.far]).toEqual([0, 0, 0, 0, 0]);
});

test('the look is kept on the device, restored, and anything unknown is Key light', () => {
  const store = fakeStorage();
  expect(reloadLighting()).toBe('key');
  const heard: string[] = [];
  const off = onLighting(id => heard.push(id));
  for (const id of ['flat', 'rim', 'glow', 'key'] as const) {
    expect(setLighting(id)).toBe(id);
    expect(store.getItem('lima-lighting')).toBe(id);
    expect(reloadLighting()).toBe(id);
  }
  expect(heard).toEqual(['flat', 'rim', 'glow', 'key']);
  off();
  setLighting('glow');
  expect(heard).toHaveLength(4);
  // a saved value from elsewhere, or nonsense, falls back to the default
  for (const bad of ['neon', '', 'FLAT', '{"id":"flat"}']) {
    store.setItem('lima-lighting', bad);
    expect(reloadLighting()).toBe('key');
  }
  store.removeItem('lima-lighting');
  expect(reloadLighting()).toBe('key');
  expect(setLighting('nope')).toBe('key');
  expect(getLighting()).toBe('key');
  expect([lightingOf(undefined), lightingOf(3), lightingOf('rim')]).toEqual(['key', 'key', 'rim']);
});

test('the rim term fits the toon and Lambert shaders it is written into', () => {
  for (const [mat, lib] of [
    [new THREE.MeshLambertMaterial(), THREE.ShaderLib.lambert],
    [new THREE.MeshToonMaterial(), THREE.ShaderLib.toon],
  ] as const) {
    withRim(mat);
    const shader = { uniforms: {} as Record<string, unknown>, fragmentShader: lib.fragmentShader, vertexShader: lib.vertexShader };
    (mat.onBeforeCompile as (s: unknown, r: unknown) => void)(shader, null);
    expect(shader.fragmentShader).toContain('uniform float limaRimStrength;');
    expect(shader.fragmentShader).toContain('totalEmissiveRadiance += limaRimColor');
    expect(Object.keys(shader.uniforms).sort()).toEqual(['limaRimColor', 'limaRimPower', 'limaRimStrength']);
    expect(mat.customProgramCacheKey()).toBe('lima-rim');
  }
  expect(rimPower(0)).toBeGreaterThan(rimPower(1));
});

test('each look relights a scene: Key light exactly as before, the others as named', () => {
  const base: RigBase = { sky: '#ffffff', ground: '#8fb83a', ambient: 1.55, sun: 2.2, background: '#7cb342', fog: { near: 30, far: 60 }, fogged: true, shadows: true };
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog('#7cb342', 30, 60);
  scene.background = new THREE.Color('#7cb342');
  const hemi = new THREE.HemisphereLight('#ffffff', '#8fb83a', 1.55);
  const sun = new THREE.DirectionalLight('#fff6e0', 2.2);
  const renderer = { shadowMap: { enabled: true } } as unknown as THREE.WebGLRenderer;
  const rig = { scene, renderer, hemi, sun, fill: fillLight(sun) };
  const fog = () => scene.fog as THREE.Fog;

  applyLook(rig, base, 'key');
  expect([hemi.intensity, sun.intensity, fog().near, fog().far]).toEqual([1.55, 2.2, 30, 60]);
  expect(hemi.groundColor.getHexString()).toBe('8fb83a');
  expect((scene.background as THREE.Color).getHexString()).toBe('7cb342');
  expect(renderer.shadowMap.enabled && sun.castShadow).toBe(true);
  expect(rig.fill.parent).toBeNull();
  expect(rimNow().strength).toBe(0);

  applyLook(rig, base, 'flat');
  expect(sun.intensity).toBe(0);
  expect(hemi.color.equals(hemi.groundColor)).toBe(true);
  expect(renderer.shadowMap.enabled || sun.castShadow).toBe(false);
  expect(fog().near).toBeGreaterThan(1000);
  expect(rimNow().strength).toBe(0);

  applyLook(rig, base, 'rim');
  expect(rig.fill.parent).toBe(scene);
  expect(rig.fill.intensity).toBeGreaterThan(0);
  expect(hemi.intensity).toBeGreaterThan(1.55);
  expect(sun.intensity).toBeLessThan(2.2);
  expect(rimNow().strength).toBeGreaterThan(0);

  applyLook(rig, base, 'glow');
  expect(rig.fill.parent).toBeNull();
  expect(rimNow().strength).toBe(0);
  expect(fog().near).toBeLessThan(30);
  expect((scene.background as THREE.Color).getHexString()).not.toBe('7cb342');
  // the farmer, about 17 units from the camera, stays clear of the haze
  expect((17 - fog().near) / (fog().far - fog().near)).toBeLessThan(0.1);

  // a scene with no fog of its own keeps none, except in Glow + fog; Low graphics keep shadows off in every look
  const plain = new THREE.Scene();
  const rig2 = { scene: plain, renderer, hemi, sun, fill: fillLight(sun) };
  applyLook(rig2, { ...base, fogged: false, shadows: false }, 'key');
  expect(plain.fog).toBeNull();
  expect(renderer.shadowMap.enabled).toBe(false);
  applyLook(rig2, { ...base, fogged: false, shadows: false }, 'glow');
  expect(plain.fog).not.toBeNull();
  expect(renderer.shadowMap.enabled).toBe(false);
});

/* In the game */

type LightingState = { look: string; label: string; ambient: number; even: boolean; sun: number; shadows: boolean; fill: number; rim: number; fog: { near: number; far: number }; halos: number; halosMade: number };
const lit = (page: Page) => page.evaluate(() => (window as unknown as { __limaWorld: { lightingState(): LightingState } }).__limaWorld.lightingState());
const settings = (page: Page) => page.getByRole('dialog', { name: 'Settings' });

test('Settings → Display → Lighting: each look relights the farm at once, with no errors, and is kept', async ({ page }) => {
  const errors: string[] = [];
  // (not three's "reading 'isReady'": React's StrictMode in the dev build mounts the farm twice, and the first farm is
  // freed while its shaders are still being compiled in the background; that happens with or without a look)
  page.on('pageerror', e => !/reading 'isReady'/.test(e.message) && errors.push(e.message));
  // a rim term that no longer fits three's shaders shows as a program error in the console
  page.on('console', m => m.type() === 'error' && /WebGLProgram|Shader Error/i.test(m.text()) && errors.push(m.text()));
  await boot(page);
  await scenario(page, 'tractor');
  // Key light to start, the farm as always lit (graphics on High, so the shadows are on whatever the machine; always
  // day, so the test machine's clock does not bring the night light)
  await page.evaluate(() => {
    const w = window as unknown as { __lima: { dispatch: (a: object) => void }; __limaWorld?: unknown; __oldWorld?: unknown };
    w.__oldWorld = w.__limaWorld;
    w.__lima.dispatch({ type: 'settings', patch: { graphics: 'high', night: 'day' } });
  });
  // the farm is rebuilt for the new graphics setting
  await page.waitForFunction(() => {
    const w = window as unknown as { __limaWorld?: unknown; __oldWorld?: unknown };
    return !!w.__limaWorld && w.__limaWorld !== w.__oldWorld;
  });
  await expect.poll(async () => (await lit(page)).shadows).toBe(true);
  await expect.poll(async () => (await lit(page)).ambient).toBeCloseTo(1.55);
  const start = await lit(page);
  expect(start.look).toBe('key');
  expect(start.ambient).toBeCloseTo(1.55);
  expect(start.sun).toBeCloseTo(2.2);
  expect(start.fog).toEqual({ near: 30, far: 60 });
  expect(start.halos).toBe(0);

  await page.getByRole('button', { name: 'Settings', exact: true }).first().click();
  await settings(page).getByRole('button', { name: 'Display', exact: true }).click();
  const group = settings(page).getByRole('radiogroup', { name: 'Lighting' });
  await expect(group.getByRole('radio')).toHaveText(['Flat', 'Key light', 'Fill + rim', 'Glow + fog']);
  await expect(group.getByRole('radio', { name: 'Key light', exact: true })).toHaveAttribute('aria-checked', 'true');

  const pick = async (label: string) => {
    await group.getByRole('radio', { name: label, exact: true }).click();
    await expect(group.getByRole('radio', { name: label, exact: true })).toHaveAttribute('aria-checked', 'true');
    // a couple of frames drawn in the new look
    await page.waitForTimeout(250);
    return lit(page);
  };

  const flat = await pick('Flat');
  expect(flat.look).toBe('flat');
  expect(flat.sun).toBe(0);
  expect(flat.even).toBe(true);
  expect(flat.shadows).toBe(false);
  expect(flat.fog.near).toBeGreaterThan(1000);

  const rim = await pick('Fill + rim');
  expect(rim.fill).toBeGreaterThan(0);
  expect(rim.rim).toBeGreaterThan(0);
  expect(rim.shadows).toBe(true);

  const glow = await pick('Glow + fog');
  expect(glow.fill).toBe(0);
  expect(glow.rim).toBe(0);
  expect(glow.fog.near).toBeLessThan(30);
  expect(glow.halosMade).toBeGreaterThan(1);

  const back = await pick('Key light');
  expect(back).toMatchObject({ look: 'key', fill: 0, rim: 0, halos: 0, fog: { near: 30, far: 60 } });
  expect(back.ambient).toBeCloseTo(1.55);
  expect(back.sun).toBeCloseTo(2.2);

  // kept on the device and restored after a reload
  await pick('Glow + fog');
  expect(await page.evaluate(() => localStorage.getItem('lima-lighting'))).toBe('glow');
  await boot(page, false);
  await page.waitForFunction(() => !!(window as unknown as { __limaWorld?: unknown }).__limaWorld);
  expect((await lit(page)).look).toBe('glow');
  // an unknown saved value opens in Key light
  await page.evaluate(() => localStorage.setItem('lima-lighting', 'disco'));
  await boot(page, false);
  await page.waitForFunction(() => !!(window as unknown as { __limaWorld?: unknown }).__limaWorld);
  expect((await lit(page)).look).toBe('key');
  expect(errors).toEqual([]);
});
