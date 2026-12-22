/* The end of a new farmer's first farm: a swarm of desert locusts comes over the fence, strips the crops and the
   trees, and the fires lit to smoke it off spread to the buildings (engine.ts plays it over the partly built farm,
   World.tsx shows the words). This file is what is seen: the locusts, the flames and the smoke. When each thing
   happens is RAID, in seconds from the start; which areas burn is up to the engine. */

import * as THREE from 'three';
import { AREAS, type AreaId } from '../build/areas';
import { GARAGE_AT, HOUSE_AT, PLOTS, TILES, TOOL_SHED_AT, tileCenter } from './field';
import { G, at, merge } from './models';

export type RaidBeat = 'calm' | 'swarm' | 'eat' | 'fire' | 'ash' | 'over';

/** Seconds from the start at which each part begins. */
export const RAID: Record<RaidBeat, number> = { calm: 0, swarm: 2.6, eat: 6, fire: 10.5, ash: 17, over: 20.5 };
const BEATS = Object.keys(RAID) as RaidBeat[];
export const beatAt = (t: number): RaidBeat => [...BEATS].reverse().find(b => t >= RAID[b])!;

/** The play-tests run the scene faster. */
export const raidClock = { scale: 1 };

const clamp = (n: number) => Math.max(0, Math.min(1, n));
/** 0 to 1 as `t` goes from a to b, eased. */
const ramp = (t: number, a: number, b: number) => {
  const k = clamp((t - a) / (b - a));
  return k * k * (3 - 2 * k);
};

/** The share of the crops eaten. */
export const eatenAt = (t: number) => ramp(t, RAID.eat, RAID.fire);
/** How dark the sky is: the swarm covers the sun, then smoke hangs over the ash. */
export const gloomAt = (t: number) => ramp(t, RAID.swarm, RAID.eat + 1) * (1 - 0.45 * ramp(t, RAID.ash, RAID.over));
/** An area catches fire, one after another, and has burnt down BURN seconds later. */
const BURN = 3;
export const burnsAt = (i: number) => RAID.fire + 0.3 + i * 0.6;
/** How much of an area still stands: 1 before its fire takes hold, 0 once it is down. */
export const standsAt = (t: number, i: number) => 1 - ramp(t, burnsAt(i) + 1, burnsAt(i) + BURN);

interface Locust {
  /** where it settles, and the offset of its loop */
  x: number;
  z: number;
  y: number;
  /** seconds after the swarm starts that it crosses the fence, its phase and its size */
  delay: number;
  ph: number;
  s: number;
}
interface Flame {
  x: number;
  z: number;
  s: number;
  /** seconds from the start: lit, and out */
  on: number;
  off: number;
  ph: number;
}

const locustShape = () =>
  merge([
    { geo: G.box, color: '#a8792a', m: at(0, 0, 0, { sx: 0.1, sy: 0.1, sz: 0.46 }) },
    { geo: G.box, color: '#6b4a18', m: at(0, 0.02, 0.25, { sx: 0.12, sy: 0.12, sz: 0.1 }) },
    { geo: G.box, color: '#e3cf8e', m: at(-0.18, 0.06, -0.04, { sx: 0.32, sy: 0.015, sz: 0.2, rz: 0.35 }) },
    { geo: G.box, color: '#e3cf8e', m: at(0.18, 0.06, -0.04, { sx: 0.32, sy: 0.015, sz: 0.2, rz: -0.35 }) },
  ]);

export class Raid {
  private locusts: Locust[] = [];
  private flames: Flame[] = [];
  private swarm: THREE.InstancedMesh;
  private fire: THREE.InstancedMesh;
  private core: THREE.InstancedMesh;
  private smoke: THREE.InstancedMesh;
  private glow = new THREE.PointLight('#ff8a2a', 0, 60, 1.1);

  /** `standing`: the areas on the farm to burn, in order. `light`: fewer of everything, for a slow phone. */
  constructor(private scene: THREE.Scene, standing: AreaId[], light: boolean) {
    const n = light ? 420 : 1100;
    for (let i = 0; i < n; i++) {
      // most go for the crops, some for the trees, the rest are all over the farm
      const field = i % 3 !== 0;
      const c = i % 6 === 0 ? { x: 15 + Math.random() * 7, z: 5 + Math.random() * 11 } : field ? tileCenter(i % PLOTS.length, Math.floor(Math.random() * TILES)) : { x: (Math.random() - 0.5) * 44, z: -20 + Math.random() * 37 };
      this.locusts.push({ x: c.x + (Math.random() - 0.5) * 2, z: c.z + (Math.random() - 0.5) * 2, y: 0.35 + Math.random() * (field ? 1.3 : 3.5), delay: Math.random() * 2.8, ph: Math.random() * 6.28, s: 0.8 + Math.random() * 0.7 });
    }
    const flame = (x: number, z: number, s: number, on: number) => this.flames.push({ x, z, s, on, off: on + BURN + 1.5 + Math.random() * 2.5, ph: Math.random() * 6.28 });
    standing.forEach((id, i) => {
      const r = AREAS.find(a => a.id === id)!.site;
      const w = r.x1 - r.x0;
      const d = r.z1 - r.z0;
      const k = Math.max(5, Math.min(light ? 9 : 20, Math.round((w * d) / 3.5)));
      for (let j = 0; j < k; j++) flame(r.x0 + w * (0.1 + 0.8 * Math.random()), r.z0 + d * (0.1 + 0.8 * Math.random()), 1.5 + Math.random() * 1.4, burnsAt(i) + Math.random() * 1.4);
    });
    // fires take at the farmhouse, the tool shed and the garage too, but they are put out in time
    for (const [b, on] of [[TOOL_SHED_AT, 1.5], [GARAGE_AT, 2.6], [HOUSE_AT, 3.4]] as const)
      for (let j = 0; j < 5; j++) flame(b.x - 1.8 + j * 0.9, b.z + 2.4 + (j % 2) * 0.4, 0.9 + Math.random() * 0.7, RAID.fire + on + Math.random());
    // the dry stalks left on the fields burn too
    PLOTS.forEach((_, f) => {
      for (let j = 0; j < (light ? 5 : 11); j++) {
        const c = tileCenter(f, Math.floor(Math.random() * TILES));
        flame(c.x, c.z, 0.9 + Math.random() * 1, RAID.fire + Math.random() * 3);
      }
    });
    const inst = (geo: THREE.BufferGeometry, mat: THREE.Material, count: number) => {
      const m = new THREE.InstancedMesh(geo, mat, count);
      m.frustumCulled = false;
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      m.visible = false;
      this.scene.add(m);
      return m;
    };
    this.swarm = inst(locustShape(), new THREE.MeshLambertMaterial({ vertexColors: true }), n);
    this.fire = inst(G.cone6.clone(), new THREE.MeshBasicMaterial({ color: '#ff7a1a', fog: false }), this.flames.length);
    this.core = inst(G.cone6.clone(), new THREE.MeshBasicMaterial({ color: '#ffd84a', fog: false }), this.flames.length);
    this.smoke = inst(G.ico1.clone(), new THREE.MeshLambertMaterial({ color: '#4a4540', transparent: true, opacity: 0.34, depthWrite: false }), this.flames.length * 2);
    this.smoke.renderOrder = 6;
    this.glow.position.set(0, 9, 0);
    this.scene.add(this.glow);
  }

  update(t: number) {
    this.moveSwarm(t);
    this.burn(t);
  }

  private moveSwarm(t: number) {
    const since = t - RAID.swarm;
    this.swarm.visible = since > 0 && t < RAID.ash;
    if (!this.swarm.visible) return;
    this.locusts.forEach((l, i) => {
      // in from the left, down onto its patch, and off to the right when the smoke comes
      const come = ramp(since, l.delay * 0.7, l.delay * 0.7 + 2.6);
      const leave = ramp(t, RAID.fire + l.delay, RAID.fire + l.delay + 3);
      const high = 4 + (l.y % 1) * 7;
      const x = l.x - (1 - come) * 48 + leave * 52 + Math.sin(t * 2.1 + l.ph) * 1.1;
      const z = l.z + Math.cos(t * 1.7 + l.ph * 1.4) * 0.9 - (1 - come) * 5;
      const y = l.y + (1 - come) * high + leave * high + Math.sin(t * 5 + l.ph) * 0.22;
      const heading = Math.PI / 2 + Math.sin(t * 1.3 + l.ph) * (come > 0.95 && leave < 0.05 ? 2 : 0.4);
      // the wings blur: the whole body rocks fast enough to read as flapping
      this.swarm.setMatrixAt(i, at(x, y, z, { ry: heading, rz: Math.sin(t * 38 + l.ph) * 0.5, s: l.s }));
    });
    this.swarm.instanceMatrix.needsUpdate = true;
  }

  private burn(t: number) {
    const on = t > RAID.fire;
    this.fire.visible = this.core.visible = this.smoke.visible = on;
    if (!on) return;
    let heat = 0;
    this.flames.forEach((f, i) => {
      const size = ramp(t, f.on, f.on + 0.8) * (1 - ramp(t, f.off - 1, f.off));
      heat += size;
      const h = f.s * size * (1.5 + 0.35 * Math.sin(t * 13 + f.ph) + 0.2 * Math.sin(t * 23 + f.ph * 2));
      const w = f.s * size * (0.85 + 0.12 * Math.sin(t * 17 + f.ph));
      this.fire.setMatrixAt(i, at(f.x, h / 2, f.z, { sx: w, sy: h, sz: w, ry: t * 2 + f.ph }));
      this.core.setMatrixAt(i, at(f.x, h * 0.3, f.z + w * 0.22, { sx: w * 0.55, sy: h * 0.6, sz: w * 0.55, ry: -t * 2 }));
      // two puffs a flame, rising and spreading on the wind; the last ones hang over the ash
      for (let k = 0; k < 2; k++) {
        const life = (t * 0.33 + f.ph + k * 0.5) % 1;
        const puff = t > f.on + life && t < f.off + 2 ? Math.sin(life * Math.PI) * f.s * (0.5 + life * 1.2) : 0;
        this.smoke.setMatrixAt(i * 2 + k, at(f.x + life * 2.4, 1 + life * 6, f.z, { s: puff, ry: f.ph }));
      }
    });
    this.glow.intensity = (heat / this.flames.length) * (150 + 25 * Math.sin(t * 11));
    this.fire.instanceMatrix.needsUpdate = this.core.instanceMatrix.needsUpdate = this.smoke.instanceMatrix.needsUpdate = true;
  }

  dispose() {
    for (const m of [this.swarm, this.fire, this.core, this.smoke]) {
      this.scene.remove(m);
      m.geometry.dispose();
      (m.material as THREE.Material).dispose();
      m.dispose();
    }
    this.scene.remove(this.glow);
  }
}
