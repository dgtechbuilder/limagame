/* The plants of the 3D farm, after Dean's reference recording (2026-12-26): pointed, folded leaves in two flat greens
   (a lit half and a shaded half), slim stems, and big, bright produce that reads from above. Each plant is one small
   geometry with its sway baked in (sway.ts bends it in the wind); a tile's plants are drawn as instances. */

import * as THREE from 'three';
import type { TrialCrop } from '../trials/model';
import { at, G } from './models';

export type CropStage = 'sprout' | 'young' | 'tall' | 'ripe' | 'stubble';

/** A leaf's two halves: the lit one and the shaded one. */
type Two = readonly [light: string, dark: string];
const FRESH: Two = ['#8fd13f', '#4f9f2c'];
const GREEN: Two = ['#6dbb35', '#2f7f2b'];
const DEEP: Two = ['#4f9f3a', '#22642c'];
const DRY: Two = ['#ffe08a', '#dda544'];

const _c = new THREE.Color();
const _v = new THREE.Vector3();

interface Leaf {
  len: number;
  wide: number;
  /** which way it points, around the stem */
  ry: number;
  /** how far from upright it leaves the stem, and how much further it has bent by the tip (radians) */
  lean: number;
  curl?: number;
  /** where it starts: height, and distance out from the stem */
  y?: number;
  out?: number;
  tones: Two;
  /** how far along the leaf is widest (0.4), and how blunt it is: 0 a spear, 1 a paddle */
  belly?: number;
  blunt?: number;
}

/** One plant being drawn: triangles with a colour, a height and a flutter for each corner. */
class Plant {
  pos: number[] = [];
  col: number[] = [];
  /** flutter of each point, and an offset to its phase */
  flut: number[] = [];

  private tri(a: number[], b: number[], c: number[], color: string, f = [0, 0, 0], shade = [1, 1, 1]) {
    this.pos.push(...a, ...b, ...c);
    this.flut.push(...f);
    _c.set(color);
    for (const s of shade) this.col.push(_c.r * s, _c.g * s, _c.b * s);
  }

  /** A pointed leaf folded along its middle, in three lengths: base, belly, shoulder, tip. */
  leaf(o: Leaf) {
    const { len, wide, ry, lean, curl = 0.5, y = 0, out = 0, tones, belly = 0.38, blunt = 0 } = o;
    const steps = [0, belly, belly + (1 - belly) * 0.55, 1];
    const half = [0.12 + blunt * 0.1, 0.5, 0.33 + blunt * 0.13, 0].map(w => w * wide);
    const dx = Math.sin(ry);
    const dz = Math.cos(ry);
    let r = out;
    let h = y;
    const mid: number[][] = [];
    const lft: number[][] = [];
    const rgt: number[][] = [];
    steps.forEach((s, i) => {
      if (i) {
        const a = lean + curl * ((s + steps[i - 1]) / 2);
        const d = (s - steps[i - 1]) * len;
        r += Math.sin(a) * d;
        h += Math.cos(a) * d;
      }
      const a = lean + curl * s;
      // the halves rise from the midrib like an open book
      const up = half[i] * 0.55;
      const er = r - Math.cos(a) * up;
      const eh = h + Math.sin(a) * up;
      mid.push([dx * r, h, dz * r]);
      lft.push([dx * er + dz * half[i], eh, dz * er - dx * half[i]]);
      rgt.push([dx * er - dz * half[i], eh, dz * er + dx * half[i]]);
    });
    const f = steps.map(s => s * s * len * 0.05);
    const shade = [0.72, 0.95, 1.05, 1.15];
    for (const [side, tone] of [
      [lft, tones[0]],
      [rgt, tones[1]],
    ] as const) {
      for (let i = 0; i < 2; i++) {
        this.tri(mid[i], side[i], side[i + 1], tone, [f[i], f[i], f[i + 1]], [shade[i], shade[i], shade[i + 1]]);
        this.tri(mid[i], side[i + 1], mid[i + 1], tone, [f[i], f[i + 1], f[i + 1]], [shade[i], shade[i + 1], shade[i + 1]]);
      }
      this.tri(mid[2], side[2], mid[3], tone, [f[2], f[2], f[3]], [shade[2], shade[2], shade[3]]);
    }
    return this;
  }

  /** `n` leaves evenly around the stem. */
  ring(n: number, turn: number, o: Omit<Leaf, 'ry'>) {
    for (let i = 0; i < n; i++) this.leaf({ ...o, ry: turn + (i / n) * Math.PI * 2 });
    return this;
  }

  /** A solid shape (a stem, a cob, a fruit), from the farm's shared shapes. */
  solid(geo: THREE.BufferGeometry, color: string, m: THREE.Matrix4) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    const P = g.getAttribute('position');
    const p: number[][] = [];
    for (let i = 0; i < P.count; i++) {
      _v.fromBufferAttribute(P, i).applyMatrix4(m);
      p.push([_v.x, _v.y, _v.z]);
    }
    for (let i = 0; i < p.length; i += 3) this.tri(p[i], p[i + 1], p[i + 2], color);
    if (g !== geo) g.dispose();
    return this;
  }

  stem(h: number, w: number, color: string, x = 0, z = 0) {
    return this.solid(STEM, color, at(x, h / 2, z, { sx: w, sy: h, sz: w }));
  }

  /** The plant set down by a matrix, written into the arrays of the geometry being made. `sway`: how far its top leans. */
  write(out: { pos: number[]; nor: number[]; col: number[]; sway: number[] }, m: THREE.Matrix4, sway: number, phase: number) {
    let top = 0.001;
    for (let i = 1; i < this.pos.length; i += 3) top = Math.max(top, this.pos[i]);
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    const c = new THREE.Vector3();
    for (let i = 0; i < this.pos.length; i += 9) {
      const pts = [a, b, c].map((v, k) => v.fromArray(this.pos, i + k * 3).applyMatrix4(m));
      const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)).normalize();
      pts.forEach((v, k) => {
        out.pos.push(v.x, v.y, v.z);
        out.nor.push(n.x, n.y, n.z);
        const h = Math.max(0, this.pos[i + k * 3 + 1]) / top;
        out.sway.push(sway * Math.pow(h, 1.5), this.flut[i / 3 + k], phase);
      });
    }
    // one push at a time: a tile can hold thousands of points
    for (const v of this.col) out.col.push(v);
  }
}

/** A stem or stake: a slim four-sided post (it is only a few pixels wide). */
const STEM = new THREE.CylinderGeometry(0.4, 0.5, 1, 4, 1, true);
/** A many-sided round, for cobs, heads and fruit. */
const ROUND = new THREE.IcosahedronGeometry(0.5, 1);
const GEM = new THREE.OctahedronGeometry(0.5, 0);

export interface Planted {
  plant: Plant;
  m: THREE.Matrix4;
  /** how far the top leans in the wind, in metres */
  sway: number;
  phase: number;
}

/** Plants set down together as one geometry. */
export function bed(plants: Planted[]): THREE.BufferGeometry {
  const out = { pos: [] as number[], nor: [] as number[], col: [] as number[], sway: [] as number[] };
  for (const p of plants) p.plant.write(out, p.m, p.sway, p.phase);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(out.pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(out.nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(out.col, 3));
  g.setAttribute('aSway', new THREE.Float32BufferAttribute(out.sway, 3));
  return g;
}

/* ---------------- the crops ---------------- */

/** Maize: a slim stalk with long arching leaves; ripe is the dry, golden plant with its fat cobs showing. */
function maize(stage: CropStage, turn: number): Plant {
  const p = new Plant();
  if (stage === 'sprout') return p.ring(3, turn, { len: 0.3, wide: 0.11, lean: 0.35, curl: 0.7, tones: FRESH });
  if (stage === 'stubble') return p.stem(0.18, 0.08, '#cfa75a').leaf({ len: 0.2, wide: 0.07, ry: turn, lean: 0.8, y: 0.05, tones: DRY });
  if (stage === 'young') {
    p.stem(0.45, 0.07, '#5aa632');
    for (let i = 0; i < 5; i++) p.leaf({ len: 0.5, wide: 0.13, ry: turn + i * 2.5, lean: 0.35, curl: 1.3, y: 0.08 + i * 0.08, tones: i > 2 ? FRESH : GREEN });
    return p;
  }
  const ripe = stage === 'ripe';
  p.stem(1.2, 0.075, ripe ? '#b98a42' : '#4f9a2e');
  for (let i = 0; i < (ripe ? 5 : 6); i++) p.leaf({ len: (ripe ? 0.5 : 0.62) - i * 0.03, wide: 0.15, ry: turn + i * 2.5, lean: 0.45, curl: ripe ? 2.1 : 1.6, y: 0.2 + i * (ripe ? 0.13 : 0.15), tones: ripe ? DRY : i > 3 ? FRESH : GREEN });
  // the tassel
  p.ring(4, turn, { len: 0.26, wide: 0.05, lean: 0.35, curl: 0.4, y: 1.14, tones: ['#f7e08a', '#d8b24a'] });
  // the cobs, in their husks
  for (const [a, y] of ripe ? [[turn + 0.6, 0.98], [turn + 3.7, 0.78]] : [[turn + 0.6, 0.7]]) {
    const x = Math.sin(a) * 0.13;
    const z = Math.cos(a) * 0.13;
    p.solid(ROUND, ripe ? '#ffd22e' : '#b7e25f', at(x, y, z, { sx: ripe ? 0.21 : 0.12, sy: ripe ? 0.46 : 0.3, sz: ripe ? 0.21 : 0.12, rx: Math.cos(a) * 0.3, rz: -Math.sin(a) * 0.3 }));
    p.ring(2, a + 1.2, { len: 0.26, wide: 0.12, lean: 0.5, curl: 0.5, y: y - 0.24, out: 0.1, tones: ripe ? DRY : GREEN });
  }
  return p;
}

const KALE: Two = ['#5fae6a', '#2a6b4a'];
const KALE_NEW: Two = ['#8fd07c', '#4f9a5c'];
/** Sukuma wiki: broad, blue-green paddles on a short stem, the young ones upright in the middle. */
function kale(stage: CropStage, turn: number): Plant {
  const p = new Plant();
  if (stage === 'sprout') return p.ring(3, turn, { len: 0.22, wide: 0.13, lean: 0.6, curl: 0.5, blunt: 1, tones: KALE_NEW });
  if (stage === 'stubble') return p.stem(0.3, 0.09, '#8a9a5a').ring(3, turn, { len: 0.2, wide: 0.13, lean: 0.4, y: 0.24, blunt: 1, tones: KALE_NEW });
  if (stage === 'young') return p.stem(0.16, 0.07, '#7fa85a').ring(5, turn, { len: 0.34, wide: 0.2, lean: 0.75, curl: 0.5, y: 0.08, blunt: 0.9, tones: KALE }).ring(3, turn + 0.5, { len: 0.22, wide: 0.13, lean: 0.25, y: 0.14, blunt: 0.9, tones: KALE_NEW });
  const s = stage === 'ripe' ? 1 : 0.86;
  return p
    .stem(0.36 * s, 0.09, '#7fa85a')
    .ring(6, turn, { len: 0.46 * s, wide: 0.27 * s, lean: 0.95, curl: 0.6, y: 0.14 * s, blunt: 0.9, tones: KALE })
    .ring(5, turn + 0.5, { len: 0.4 * s, wide: 0.23 * s, lean: 0.55, curl: 0.5, y: 0.26 * s, blunt: 0.9, tones: KALE })
    .ring(4, turn + 0.2, { len: 0.28 * s, wide: 0.15 * s, lean: 0.2, curl: 0.4, y: 0.34 * s, blunt: 0.8, tones: KALE_NEW });
}

/** Beans: a low bush of three-part leaves, hung with pods; ripe is the dry bush with fat, pale pods. */
function beans(stage: CropStage, turn: number): Plant {
  const p = new Plant();
  if (stage === 'sprout') return p.stem(0.1, 0.035, '#8fbf5a').ring(2, turn, { len: 0.18, wide: 0.13, lean: 0.9, y: 0.09, tones: FRESH }).ring(2, turn + 1.57, { len: 0.12, wide: 0.08, lean: 0.4, y: 0.1, tones: FRESH });
  if (stage === 'stubble') return p.stem(0.14, 0.05, '#b49a5c').leaf({ len: 0.14, wide: 0.07, ry: turn, lean: 1.1, y: 0.06, tones: DRY });
  const s = stage === 'young' ? 0.75 : 1;
  const ripe = stage === 'ripe';
  p.stem(0.34 * s, 0.05, ripe ? '#b08a48' : '#4f8f32');
  for (let i = 0; i < 6; i++)
    for (const d of [-0.55, 0, 0.55])
      p.leaf({ len: (i % 2 ? 0.24 : 0.3) * s, wide: 0.15 * s, ry: turn + i * 1.05 + d, lean: i % 2 ? 0.45 : 0.95, curl: 0.5, y: (i % 2 ? 0.26 : 0.12) * s, out: 0.04, tones: ripe ? (i % 2 ? DRY : ['#cfd06a', '#94993c']) : i % 2 ? FRESH : GREEN });
  if (stage !== 'young')
    for (let i = 0; i < 5; i++) {
      const a = turn + i * 1.26 + 0.4;
      p.solid(GEM, ripe ? '#fff3c4' : '#b9ec62', at(Math.sin(a) * 0.2, 0.33, Math.cos(a) * 0.2, { sx: 0.09, sy: 0.34, sz: 0.09, rx: Math.cos(a) * 0.7, rz: -Math.sin(a) * 0.7 }));
    }
  return p;
}

/** Spinach: a full rosette of glossy, pointed leaves. */
function spinach(stage: CropStage, turn: number): Plant {
  const p = new Plant();
  if (stage === 'sprout') return p.ring(4, turn, { len: 0.2, wide: 0.08, lean: 0.55, tones: FRESH });
  if (stage === 'stubble') return p.ring(4, turn, { len: 0.12, wide: 0.07, lean: 0.6, tones: ['#b5c56a', '#8a9a4a'] });
  const s = stage === 'young' ? 0.72 : stage === 'tall' ? 0.9 : 1.05;
  return p
    .ring(6, turn, { len: 0.42 * s, wide: 0.17 * s, lean: 0.95, curl: 0.45, tones: DEEP })
    .ring(5, turn + 0.4, { len: 0.42 * s, wide: 0.16 * s, lean: 0.55, curl: 0.45, y: 0.03, tones: GREEN })
    .ring(3, turn + 0.9, { len: 0.34 * s, wide: 0.12 * s, lean: 0.18, curl: 0.4, y: 0.05, tones: FRESH });
}

const CAB: Two = ['#7cc08a', '#3f8560'];
/** Cabbage: wide outer leaves cupped around a pale head, fat and firm when ripe. */
function cabbage(stage: CropStage, turn: number): Plant {
  const p = new Plant();
  if (stage === 'sprout') return p.ring(3, turn, { len: 0.2, wide: 0.15, lean: 0.75, blunt: 1, tones: ['#9ad68a', '#5fa56a'] });
  if (stage === 'stubble') return p.stem(0.12, 0.09, '#8a9a5a').ring(4, turn, { len: 0.24, wide: 0.17, lean: 1.2, curl: 0.2, blunt: 1, tones: ['#c3cf7a', '#8fa055'] });
  const s = stage === 'young' ? 0.75 : 1;
  p.ring(7, turn, { len: 0.36 * s, wide: 0.27 * s, lean: 1.05, curl: 0.1, y: 0.02, blunt: 1, tones: CAB });
  if (stage === 'young') return p.ring(4, turn + 0.3, { len: 0.26, wide: 0.18, lean: 0.45, curl: -0.3, y: 0.04, blunt: 1, tones: ['#a9dc8c', '#6fb070'] });
  const r = stage === 'ripe' ? 0.42 : 0.3;
  p.solid(ROUND, '#cdeb95', at(0, r * 0.5, 0, { sx: r, sy: r * 0.88, sz: r, ry: turn }));
  // the head's wrapping leaves, hugging it
  return p.ring(5, turn + 0.4, { len: r * 1.15, wide: r * 0.75, lean: 0.95, curl: -1.7, y: 0.03, out: r * 0.18, blunt: 1, tones: ['#a9dc7c', '#74b862'] });
}

/** Yam: a vine up its stake on a mound of soil, hung with heart-shaped leaves; ripe is the vine turned gold. */
function yam(stage: CropStage, turn: number): Plant {
  const p = new Plant();
  p.solid(ROUND, '#7a4a2c', at(0, 0.02, 0, { sx: 0.46, sy: 0.24, sz: 0.46 }));
  if (stage === 'sprout') return p.stem(0.26, 0.035, '#6a8f3a').ring(3, turn, { len: 0.16, wide: 0.11, lean: 0.8, y: 0.2, tones: FRESH });
  p.stem(1.15, 0.05, '#b5824c');
  if (stage === 'stubble') return p;
  const young = stage === 'young';
  const n = young ? 7 : 15;
  const h = young ? 0.5 : 1.02;
  for (let i = 0; i < n; i++)
    p.leaf({ len: 0.27, wide: 0.23, ry: turn + i * 2.4, lean: 1.15, curl: 0.9, y: 0.16 + (i / n) * h, out: 0.03, belly: 0.28, blunt: 0.3, tones: stage === 'ripe' ? (i % 3 ? ['#ffdf62', '#d9a836'] : ['#cfdc5a', '#93a83a']) : i > n - 4 ? FRESH : GREEN });
  return p;
}

const PLANTS: Record<TrialCrop, (stage: CropStage, turn: number) => Plant> = { maize, kale, beans, spinach, cabbage, yam };
/** How far a full-grown top leans, in metres; stubble and heads close to the ground barely move. */
const LEAN: Record<TrialCrop, number> = { maize: 0.11, kale: 0.045, beans: 0.04, spinach: 0.04, cabbage: 0.018, yam: 0.05 };
const STAGE_LEAN: Record<CropStage, number> = { sprout: 0.5, young: 0.8, tall: 1, ripe: 1, stubble: 0.15 };
/** Where the plants stand on a tile: four in two straight rows, or two yam mounds. */
const FOUR = [
  [-0.27, -0.28],
  [0.27, -0.28],
  [-0.27, 0.28],
  [0.27, 0.28],
];
const TWO = [
  [-0.25, -0.2],
  [0.25, 0.22],
];

/** One tile of a crop at a stage. */
export function cropTile(crop: TrialCrop, stage: CropStage): THREE.BufferGeometry {
  return bed(
    (crop === 'yam' ? TWO : FOUR).map(([x, z], i) => ({
      plant: PLANTS[crop](stage, x * 7 + z * 3 + i),
      m: at(x, 0.06, z),
      sway: LEAN[crop] * STAGE_LEAN[stage],
      phase: i * 1.9,
    })),
  );
}

/* ---------------- grass and weeds ---------------- */

const WEED: Two = ['#5c9e34', '#285f22'];
export function weedTile(): THREE.BufferGeometry {
  return bed(
    [
      [-0.2, -0.15, 1],
      [0.22, 0.2, 0.8],
      [0.05, 0.38, 0.7],
    ].map(([x, z, s], i) => ({ plant: new Plant().ring(6, i, { len: 0.46 * s, wide: 0.1, lean: 0.5, curl: 0.7, tones: WEED }).ring(3, i + 0.5, { len: 0.5 * s, wide: 0.08, lean: 0.12, curl: 0.5, tones: GREEN }), m: at(x, 0.05, z), sway: 0.05, phase: i * 2.1 })),
  );
}

/** A tuft of grass, `s` times a metre-high one. */
function tuft(s: number, turn: number, tones: Two): Plant {
  const p = new Plant();
  for (let i = 0; i < 8; i++) p.leaf({ len: (0.7 + (i % 3) * 0.2) * s, wide: 0.13 * s, ry: turn + i * 0.785, lean: i % 2 ? 0.2 : 0.55, curl: 0.7, out: 0.05 * s, tones });
  return p;
}
const MEADOW: Two = ['#a4d93f', '#62a82a'];

/** Wild grass and bush on unprepared land. */
export function wildTile(): THREE.BufferGeometry {
  return bed([
    { plant: tuft(0.55, 0, MEADOW), m: at(-0.2, 0, -0.15), sway: 0.05, phase: 0 },
    { plant: tuft(0.45, 1, GREEN), m: at(0.25, 0, 0.25), sway: 0.04, phase: 2 },
  ]);
}

/** The farm's own tufts of grass, each [x, z, size]. */
export function grassTufts(spots: readonly (readonly [number, number, number])[]): THREE.BufferGeometry {
  return bed(spots.map(([x, z, s], i) => ({ plant: tuft(s, i, i % 2 ? MEADOW : GREEN), m: at(x, 0, z), sway: 0.09 * s, phase: i * 1.3 })));
}

/* ---------------- the greenhouse ---------------- */

/** One plant of a greenhouse crop at a stage (0 just planted … 3 ready). */
export function greenhousePlant(crop: string, stage: number, seed: number): Plant {
  const p = new Plant();
  const g = 0.45 + 0.2 * stage;
  const ripe = stage === 3;
  const turn = seed * 1.7;
  const round = (a: number, r: number, y: number, color: string, w: number, h = w, geo = ROUND) => p.solid(geo, color, at(Math.sin(a) * r, y, Math.cos(a) * r, { sx: w, sy: h, sz: w }));
  if (crop === 'tomatoes' || crop === 'cucumber') {
    // a vine up its string: taller each stage
    const tall = 0.25 + stage * 0.28;
    p.stem(tall, 0.04, '#5e8f2c');
    const n = 5 + stage * 3;
    for (let i = 0; i < n; i++) p.leaf({ len: 0.2 + 0.02 * stage, wide: crop === 'cucumber' ? 0.18 : 0.12, ry: turn + i * 2.4, lean: 0.9, curl: 0.9, y: 0.05 + (i / n) * tall, tones: i > n - 4 ? FRESH : GREEN });
    if (stage >= 2)
      for (let i = 0; i < 4; i++) {
        const a = turn + i * 2.1;
        const y = 0.18 + i * 0.16;
        if (crop === 'tomatoes') round(a, 0.13, y, ripe ? '#ee2f26' : '#a9d659', 0.13);
        else round(a, 0.13, y, ripe ? '#2f8a35' : '#8fd05a', 0.08, ripe ? 0.26 : 0.16);
      }
    return p;
  }
  if (crop === 'strawberries') {
    p.ring(6, turn, { len: 0.26 * g, wide: 0.13 * g, lean: 0.85, tones: GREEN }).ring(3, turn + 0.5, { len: 0.24 * g, wide: 0.1 * g, lean: 0.3, tones: FRESH });
    if (stage === 1) for (let i = 0; i < 3; i++) round(turn + i * 2.1, 0.12, 0.13, '#ffffff', 0.06, 0.04);
    if (stage >= 2) for (let i = 0; i < 4; i++) p.solid(G.cone6, ripe ? '#f02a3c' : '#d3e88a', at(Math.sin(turn + i * 1.57) * 0.18, 0.07, Math.cos(turn + i * 1.57) * 0.18, { s: 0.11, rx: Math.PI }));
    return p;
  }
  // capsicum and chillies: a bushy plant, the fruit hanging among the leaves
  const cap = crop === 'capsicum';
  p.stem(0.34 * g, 0.045, '#5e8f2c')
    .ring(5, turn, { len: 0.27 * g, wide: 0.13 * g, lean: 0.95, y: 0.14 * g, tones: GREEN })
    .ring(5, turn + 0.6, { len: 0.27 * g, wide: 0.13 * g, lean: 0.6, y: 0.26 * g, tones: GREEN })
    .ring(3, turn + 0.2, { len: 0.2 * g, wide: 0.1 * g, lean: 0.2, y: 0.32 * g, tones: FRESH });
  if (stage >= 2)
    for (let i = 0; i < 3; i++) {
      const a = turn + i * 2.1;
      const color = cap ? (ripe ? ['#ee2f26', '#ffc526', '#46a83c'][i] : '#8fd05a') : ripe ? '#e02a1e' : '#7cb83c';
      if (cap) round(a, 0.2 * g, 0.24 * g, color, 0.15, 0.18);
      else p.solid(G.cone6, color, at(Math.sin(a) * 0.2 * g, 0.22 * g, Math.cos(a) * 0.2 * g, { sx: 0.05, sy: 0.18, sz: 0.05, rx: Math.PI }));
    }
  return p;
}

/* ---------------- picked produce ---------------- */

/** What jumps out of a tile when it is harvested: the produce, big, in a spray of its leaves. */
export function pickedProduce(crop: TrialCrop): THREE.BufferGeometry {
  const p = new Plant();
  const spray = (tones: Two) => p.ring(5, 0.3, { len: 0.32, wide: 0.15, lean: 1.25, curl: -0.5, y: -0.12, out: 0.2, tones });
  if (crop === 'maize') {
    p.solid(ROUND, '#ffd22e', at(0, 0.08, 0, { sx: 0.24, sy: 0.56, sz: 0.24, rz: 0.35 }));
    p.ring(4, 0.2, { len: 0.36, wide: 0.16, lean: 0.35, curl: 0.7, y: -0.22, out: 0.05, tones: FRESH });
  } else if (crop === 'kale') p.ring(5, 0, { len: 0.5, wide: 0.24, lean: 0.35, curl: 0.5, y: -0.2, blunt: 0.9, tones: KALE }).ring(3, 0.6, { len: 0.4, wide: 0.18, lean: 0.1, y: -0.2, blunt: 0.9, tones: KALE_NEW });
  else if (crop === 'spinach') p.ring(6, 0, { len: 0.5, wide: 0.18, lean: 0.4, curl: 0.5, y: -0.2, tones: GREEN }).ring(3, 0.5, { len: 0.42, wide: 0.14, lean: 0.1, y: -0.2, tones: FRESH });
  else if (crop === 'beans') {
    for (let i = 0; i < 5; i++) p.solid(GEM, i % 2 ? '#ffe9a0' : '#e8c96a', at(Math.sin(i * 1.26) * 0.1, 0, Math.cos(i * 1.26) * 0.1, { sx: 0.1, sy: 0.46, sz: 0.1, rz: Math.sin(i * 1.26) * 0.5, rx: -Math.cos(i * 1.26) * 0.5 }));
    spray(DRY);
  } else if (crop === 'cabbage') {
    p.solid(ROUND, '#cdeb95', at(0, 0, 0, { sx: 0.44, sy: 0.4, sz: 0.44 }));
    spray(CAB);
  } else {
    p.solid(ROUND, '#a8683c', at(0, 0, 0, { sx: 0.26, sy: 0.54, sz: 0.26, rz: 0.6 }));
    spray(['#f0d35a', '#b8942e']);
  }
  return bed([{ plant: p, m: at(0, 0, 0), sway: 0, phase: 0 }]);
}

/** A torn bit of leaf, for the flecks that fly up from worked plants. */
export function leafFleck(): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -1, 0.42, 0.18, 0, 0, 0, 0.2, 0, 0, -1, 0, 0, 0.2, -0.42, 0.18, 0, 0, 0, 0.2, 0.42, 0.18, 0, 0, 0, 1, 0, 0, 0.2, 0, 0, 1, -0.42, 0.18, 0], 3));
  g.computeVertexNormals();
  return g;
}
