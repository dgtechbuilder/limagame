/* The lighting looks (looks.ts) in three.js: one hook, applyLook, that relights a scene lit the farm's way (a sky
   light, a sun, a colour background and optional linear fog) by the chosen look, plus the two pieces that are not just
   light settings: the rim term in the characters' shader, and the soft halo sprite used for glow.

   Nothing here allocates per frame. Switching a look only changes light values, the fog distances and a few shared
   uniforms; the one exception is the Fill + rim look's extra light (and shadows on or off), which three.js handles by
   recompiling the lit shaders once, at the switch, never while playing. */

import * as THREE from 'three';
import { getLighting, lookOf, type LightingId, type LightingLook } from './looks';

/* ---------------- the rim (Fill + rim) ---------------- */

/** Shared by every material given a rim: changing them relights all of them, with no shader rebuilt. */
const RIM = {
  limaRimColor: { value: new THREE.Color('#ffffff') },
  limaRimStrength: { value: 0 },
  limaRimPower: { value: 3 },
};

/** A look's rim, from its width (0 thin .. 1 wide) to the fresnel power the shader uses. */
export function rimPower(width: number) {
  return 6 - 4.5 * Math.min(1, Math.max(0, width));
}

/** Sets the rim for a look on every material with one (strength 0 adds nothing: the other looks draw as before). */
export function setRim(look: LightingLook) {
  RIM.limaRimColor.value.set(look.rim.color);
  RIM.limaRimStrength.value = look.rim.intensity;
  RIM.limaRimPower.value = rimPower(look.rim.width);
}

/** The rim as it stands (for the play-tests). */
export function rimNow() {
  return { strength: RIM.limaRimStrength.value, power: RIM.limaRimPower.value, color: `#${RIM.limaRimColor.value.getHexString()}` };
}

/** Gives a Lambert or toon material the rim: a fresnel edge (bright where the surface turns away from the camera)
    added to its emissive light, in the rim light's colour. Used for the characters, the animals and the things to
    pick up (models.ts lam). */
export function withRim<M extends THREE.MeshLambertMaterial | THREE.MeshToonMaterial>(m: M): M {
  m.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, RIM);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 limaRimColor;\nuniform float limaRimStrength;\nuniform float limaRimPower;')
      .replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\n\ttotalEmissiveRadiance += limaRimColor * ( limaRimStrength * pow( 1.0 - saturate( dot( normal, normalize( vViewPosition ) ) ), limaRimPower ) );',
      );
  };
  m.customProgramCacheKey = () => 'lima-rim';
  return m;
}

/* ---------------- glow (Glow + fog) ---------------- */

let halo: THREE.CanvasTexture | null = null;
/** A soft round light, drawn once and shared by every halo (a cheap bloom: no full-screen pass, which a low-cost
    phone could not afford). */
export function haloTexture() {
  if (halo) return halo;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)');
  r.addColorStop(0.25, 'rgba(255,255,255,0.55)');
  r.addColorStop(0.6, 'rgba(255,255,255,0.14)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 64);
  halo = new THREE.CanvasTexture(c);
  halo.colorSpace = THREE.SRGBColorSpace;
  return halo;
}

/** A halo sprite in a colour, `size` across, hidden until the glow look shows it. */
export function haloSprite(material: THREE.SpriteMaterial, size: number) {
  const s = new THREE.Sprite(material);
  s.scale.set(size, size, 1);
  s.visible = false;
  s.renderOrder = 4;
  s.raycast = () => undefined;
  s.userData.halo = true;
  return s;
}

export function haloMaterial(color: THREE.ColorRepresentation) {
  return new THREE.SpriteMaterial({ map: haloTexture(), color, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.8 });
}

/* ---------------- the hook ---------------- */

/** The scene's own light: what it draws with Key light (today's look). */
export type RigBase = {
  sky: THREE.ColorRepresentation;
  ground: THREE.ColorRepresentation;
  ambient: number;
  sun: number;
  background: THREE.ColorRepresentation;
  /** the scene's fog distances (or, for a scene without fog, the distances the Glow + fog haze is measured from) */
  fog: { near: number; far: number };
  /** whether the scene has fog of its own */
  fogged: boolean;
  /** shadows allowed at this graphics setting */
  shadows: boolean;
};

export type Rig = {
  scene: THREE.Scene;
  renderer: THREE.WebGLRenderer;
  hemi: THREE.HemisphereLight;
  sun: THREE.DirectionalLight;
  /** the shadowless fill light (made by fillLight; in the scene only while a look uses it) */
  fill: THREE.DirectionalLight;
};

/** No fog, without changing the fog's kind (which would rebuild every shader): pushed far past the camera. */
const NO_FOG = { near: 1e4, far: 2e4 };

/** A fill light aimed at the sun's own target, for applyLook. */
export function fillLight(sun: THREE.DirectionalLight) {
  const f = new THREE.DirectionalLight('#ffffff', 0);
  f.castShadow = false;
  f.target = sun.target;
  f.name = 'lighting-fill';
  return f;
}

/** Puts the fill light on its side of whatever the sun looks at (call when the sun's target moves). */
export function placeFill(rig: Rig, look: LightingLook) {
  const t = rig.sun.target.position;
  const [x, y, z] = look.fill.dir;
  rig.fill.position.set(t.x + x * 20, t.y + y * 20, t.z + z * 20);
}

/** Relights a scene by a look. Returns what it set, for the play-tests. */
export function applyLook(rig: Rig, base: RigBase, id: LightingId = getLighting()) {
  const look = lookOf(id);
  const { scene, hemi, sun, fill, renderer } = rig;
  // the sky light, even on every side for Flat
  hemi.color.set(base.sky);
  hemi.groundColor.set(look.ambient.even ? base.sky : base.ground);
  hemi.intensity = base.ambient * look.ambient.intensity;
  // the sun, its shadow on or off and how dark it falls
  sun.intensity = base.sun * look.key.intensity;
  const shadows = base.shadows && look.key.shadows && look.key.intensity > 0;
  sun.castShadow = shadows;
  renderer.shadowMap.enabled = shadows;
  const sh = sun.shadow as THREE.LightShadow & { intensity?: number };
  if (sh.intensity !== undefined) sh.intensity = look.key.shadowStrength || 1;
  // the fill, from the other side, only in the scene while it is on (no cost in the other looks)
  fill.color.set(look.fill.color);
  fill.intensity = base.sun * look.fill.intensity;
  if (fill.intensity > 0) {
    if (!fill.parent) scene.add(fill);
    placeFill(rig, look);
  } else if (fill.parent) fill.removeFromParent();
  setRim(look);
  // fog, and the sky behind it in the haze's colour
  const sky = new THREE.Color(base.background);
  const wantFog = look.fog.far > 0 && (base.fogged || look.fog.mix > 0);
  if (wantFog && look.fog.mix > 0) sky.lerp(new THREE.Color(look.fog.color), look.fog.mix);
  if (scene.background instanceof THREE.Color || scene.background === null) scene.background = sky;
  if (wantFog) {
    const near = base.fog.near * look.fog.near;
    const far = Math.max(near + 1, base.fog.far * look.fog.far);
    if (scene.fog instanceof THREE.Fog) {
      scene.fog.color = sky;
      scene.fog.near = near;
      scene.fog.far = far;
    } else scene.fog = new THREE.Fog(sky, near, far);
  } else if (scene.fog instanceof THREE.Fog) {
    scene.fog.color = sky;
    scene.fog.near = NO_FOG.near;
    scene.fog.far = NO_FOG.far;
  }
  return look;
}
