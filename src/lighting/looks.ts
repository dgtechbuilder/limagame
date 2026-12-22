/* Lighting looks (Settings → Display → Lighting): four ways to light the 3D farm, the same four, with the same ids,
   labels and order, as every Kunta Content web game. This file is the table and the saved choice only (no three.js),
   so the rules test can load it on its own; src/lighting/three.ts turns a look into lights, fog and glow.

   Every number is a share of the scene's own light, not an absolute value: 1 means "as the scene lights itself
   today". So Key light, the default, is all 1s and draws each scene exactly as it was drawn before looks existed, and
   the same table fits the farm, its night and the shop floor, whose lights differ. */

export type LightingId = 'flat' | 'key' | 'rim' | 'glow';

export type LightingLook = {
  id: LightingId;
  label: string;
  /** one line for Settings */
  body: string;
  /** the sky light (a hemisphere): `intensity` × the scene's own; `even` lights every side alike (sky colour below too) */
  ambient: { intensity: number; even: boolean };
  /** the sun: `intensity` × the scene's own, its colour and direction kept; `shadows` off drops the shadow map;
      `shadowStrength` 1 = today's hard shadow, lower = a softer, lighter one */
  key: { intensity: number; shadows: boolean; shadowStrength: number };
  /** a second, shadowless light from the side opposite the sun: `intensity` × the sun's own, in `color`; `dir` points
      from the scene towards the light, in the farm's axes (x east, y up, z towards the camera) */
  fill: { color: string; intensity: number; dir: [number, number, number] };
  /** a bright edge on the characters, animals and the things to pick up (a fresnel term in their shader), in the rim
      light's `color`; `width` 0..1 from a thin line to a wide band */
  rim: { color: string; intensity: number; width: number };
  /** how much the bright things glow (the task arrow, lit lamps and windows): a soft additive halo, 0 = none */
  glow: { strength: number };
  /** fog: `near` and `far` × the scene's own fog distances (0 for both = no fog at all); `color` mixes into the sky by
      `mix`; `density` 0 = linear fog (the only kind used: switching kinds would rebuild every shader) */
  fog: { color: string; mix: number; near: number; far: number; density: number };
};

export const LIGHTING_LOOKS: readonly LightingLook[] = [
  {
    id: 'flat',
    label: 'Flat',
    body: 'Even light, no shadows, no glow, no fog. The clearest and lightest to draw.',
    ambient: { intensity: 1.9, even: true },
    key: { intensity: 0, shadows: false, shadowStrength: 0 },
    fill: { color: '#ffffff', intensity: 0, dir: [1, 0.6, 0.4] },
    rim: { color: '#ffffff', intensity: 0, width: 0 },
    glow: { strength: 0 },
    fog: { color: '#ffffff', mix: 0, near: 0, far: 0, density: 0 },
  },
  {
    id: 'key',
    label: 'Key light',
    body: 'The sun from one side: a lit side, a shaded side and cast shadows. How the farm has always looked.',
    ambient: { intensity: 1, even: false },
    key: { intensity: 1, shadows: true, shadowStrength: 1 },
    fill: { color: '#ffffff', intensity: 0, dir: [1, 0.6, 0.4] },
    rim: { color: '#ffffff', intensity: 0, width: 0 },
    glow: { strength: 0 },
    fog: { color: '#ffffff', mix: 0, near: 1, far: 1, density: 0 },
  },
  {
    id: 'rim',
    label: 'Fill + rim',
    body: 'A softer sun with a cool fill from the other side, and a warm bright edge round the farmer and the animals.',
    ambient: { intensity: 1.25, even: false },
    key: { intensity: 0.7, shadows: true, shadowStrength: 0.55 },
    fill: { color: '#dfe9ff', intensity: 0.35, dir: [1, 0.45, 0.5] },
    rim: { color: '#ffe2a6', intensity: 0.85, width: 0.55 },
    glow: { strength: 0 },
    fog: { color: '#ffffff', mix: 0, near: 1, far: 1, density: 0 },
  },
  {
    id: 'glow',
    label: 'Glow + fog',
    body: 'The task arrow, lamps and windows glow, and a warm haze softens the far side of the farm.',
    ambient: { intensity: 0.95, even: false },
    key: { intensity: 0.85, shadows: true, shadowStrength: 1 },
    fill: { color: '#ffffff', intensity: 0, dir: [1, 0.6, 0.4] },
    rim: { color: '#ffffff', intensity: 0, width: 0 },
    glow: { strength: 1 },
    fog: { color: '#fff1d2', mix: 0.35, near: 0.45, far: 1.15, density: 0 },
  },
];

export const LIGHTING_IDS: readonly LightingId[] = LIGHTING_LOOKS.map(l => l.id);

/** Key light: it is how the farm was lit before there was a choice (a sun with shadows over a bright sky light). */
export const DEFAULT_LIGHTING: LightingId = 'key';

/** Kept on this device beside the game's other lima- keys (not in the save, so Reset progress keeps it). */
export const LIGHTING_KEY = 'lima-lighting';

/** A saved or typed value as a look: anything unknown is the default. */
export function lightingOf(raw: unknown): LightingId {
  return typeof raw === 'string' && (LIGHTING_IDS as readonly string[]).includes(raw) ? (raw as LightingId) : DEFAULT_LIGHTING;
}

export function lookOf(id: LightingId): LightingLook {
  return LIGHTING_LOOKS.find(l => l.id === id) ?? LIGHTING_LOOKS[1];
}

function storage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

let current: LightingId | null = null;
const listeners = new Set<(id: LightingId) => void>();

/** The chosen look (read from the device the first time). */
export function getLighting(): LightingId {
  if (current === null) {
    let raw: string | null = null;
    try {
      raw = storage()?.getItem(LIGHTING_KEY) ?? null;
    } catch {
      /* storage unavailable: the default */
    }
    current = lightingOf(raw);
  }
  return current;
}

/** Choose a look: kept on the device, and every scene listening relights at once. Returns the look applied. */
export function setLighting(id: string): LightingId {
  const next = lightingOf(id);
  try {
    storage()?.setItem(LIGHTING_KEY, next);
  } catch {
    /* storage full or blocked: the look still applies until the game closes */
  }
  if (next === current) return next;
  current = next;
  listeners.forEach(fn => fn(next));
  return next;
}

/** Called with the new look each time it changes; returns the unsubscribe. */
export function onLighting(fn: (id: LightingId) => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/** Forget the cached choice, so the next getLighting() reads the device again (the rules test; a restore). */
export function reloadLighting(): LightingId {
  current = null;
  return getLighting();
}
