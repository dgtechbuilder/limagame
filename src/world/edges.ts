/* The wild edge of the map: trees, bushes, rocks, grass clumps and a few flowers outside the farm's back, left and right
   fences, so the camera never looks out onto an empty green plain. Only the farm's own low-poly pieces are used
   (models.ts), spaced on a jittered grid with a fixed seed (the same edge every time). Everything outside one fence is
   merged into one mesh: three draw calls for the whole edge, and each is skipped when that side is off screen.
   Nothing here blocks the farmer, who never leaves the fence. */

import * as THREE from 'three';
import { at, bush, farmTree, flowers, grassClump, merge, palmTree, place, rock, tallTree, tree, umbrellaTree, vcMaterial, type Part } from './models';
import { place as here, type EdgeTree } from '../region/model';

/** The farm's fence line (engine.ts buildStatic): x -22.4..22.4, back at z -21.2, front at z 17.6. */
export const FENCE = { x0: -22.4, x1: 22.4, z0: -21.2, z1: 17.6 };

/** How far the edge reaches past the fence (the follow camera sees about 15 units to the side and 9 behind). */
const REACH = { side: 15, back: 11 };
/** How far south the side strips run, past the front fence's line. */
const SOUTH = 26;
/** One piece per cell of this size (then jittered), so the edge stays sparse. */
const CELL = 3.1;
/** Open ground kept just outside the fence. */
const GAP = 0.9;

export type EdgeKind = 'tree' | 'farmTree' | 'tallTree' | 'bush' | 'rock' | 'grass' | 'flowers';
export type EdgeItem = { kind: EdgeKind; x: number; z: number; s: number; ry: number; tint: number };
export type Side = 'back' | 'left' | 'right';

/** Places the edge keeps clear of anything taller than a grass clump: the partner billboards in the four corners
    (engine.ts BILLBOARDS), so no tree stands behind or in front of a board. */
export type Keep = { x: number; z: number; r: number };

/** A small seeded random (mulberry32): the same edge on every load. */
function rand(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** How far a point is outside the fence (0 on the fence line). */
function outside(x: number, z: number) {
  return Math.max(FENCE.x0 - x, x - FENCE.x1, FENCE.z0 - z, 0);
}

function sideOf(x: number): Side {
  if (x < FENCE.x0) return 'left';
  if (x > FENCE.x1) return 'right';
  return 'back';
}

/** Picks a piece for a spot d units outside the fence: grass and rocks close in, bushes and then trees further out. */
function pick(r: number, d: number, tall: boolean): EdgeKind | null {
  const treeW = !tall || d < 2.6 ? 0 : Math.min(0.5, 0.18 + d * 0.04);
  const table: [EdgeKind | null, number][] = [
    ['tree', treeW * 0.5],
    ['farmTree', treeW * 0.3],
    ['tallTree', treeW * 0.2],
    ['bush', tall && d > 1.4 ? 0.2 : 0],
    ['rock', 0.12],
    ['grass', 0.26],
    ['flowers', 0.04],
  ];
  let acc = 0;
  for (const [k, w] of table) {
    acc += w;
    if (r < acc) return k;
  }
  return null;
}

/** Every piece along the back, left and right edges. */
export function edgePlan(keep: Keep[]): EdgeItem[] {
  const rnd = rand(0x1a3e5);
  const out: EdgeItem[] = [];
  const x0 = FENCE.x0 - REACH.side;
  const x1 = FENCE.x1 + REACH.side;
  const z0 = FENCE.z0 - REACH.back;
  for (let gx = x0; gx < x1; gx += CELL) {
    for (let gz = z0; gz < SOUTH; gz += CELL) {
      const x = gx + rnd() * CELL;
      const z = gz + rnd() * CELL;
      const roll = rnd();
      const s = rnd();
      const ry = rnd() * Math.PI * 2;
      const extra = rnd();
      const d = outside(x, z);
      // inside the fence (and the strip south of the farm, which the user didn't ask for) stays as it is
      if (d < GAP || (z > FENCE.z1 && x > FENCE.x0 && x < FENCE.x1)) continue;
      const near = keep.some(k => Math.hypot(x - k.x, z - k.z) < k.r);
      const kind = pick(roll, d, !near);
      if (!kind) continue;
      const scale =
        kind === 'tree' ? 0.75 + s * 0.4 : kind === 'farmTree' ? 1.0 + s * 0.5 : kind === 'tallTree' ? 0.85 + s * 0.4 : kind === 'bush' ? 0.6 + s * 0.45 : kind === 'rock' ? 0.7 + s * 0.8 : 1.0 + s * 0.6;
      out.push({ kind, x, z, s: scale, ry, tint: s > 0.5 ? 1 : 0 });
      // a grass clump or a pebble at the foot of some trees and bushes, so they sit in the ground
      if ((kind === 'tree' || kind === 'farmTree' || kind === 'bush') && extra < 0.45) {
        const a = extra * 40;
        const gxp = x + Math.cos(a) * 1.3;
        const gzp = z + Math.sin(a) * 1.3;
        if (outside(gxp, gzp) >= GAP) out.push({ kind: extra < 0.15 ? 'rock' : 'grass', x: gxp, z: gzp, s: 0.8 + extra, ry: a, tint: 0 });
      }
    }
  }
  return out;
}

/** The big tree of the place where the player farms (src/region): umbrella thorns on the savanna, oil palms in West
    Africa, conifers in North America. */
function landmark(t: EdgeTree, s: number, tint: number): Part[] {
  if (t === 'palm') return palmTree(s * 0.9, tint);
  if (t === 'conifer') return tallTree(s * 1.1);
  return umbrellaTree(s * 0.85, tint);
}

function partsOf(i: EdgeItem, t: EdgeTree): Part[] {
  const m = at(i.x, 0, i.z, { ry: i.ry });
  switch (i.kind) {
    case 'tree':
      // every other big tree is the place's own; the rest stay round-crowned
      return place(i.tint ? landmark(t, i.s, i.tint) : tree(i.s, i.tint), m);
    case 'farmTree':
      return place(farmTree(i.s, i.tint), m);
    case 'tallTree':
      return place(tallTree(i.s), m);
    case 'bush':
      return place(bush(i.s), m);
    case 'rock':
      return place(rock(i.s), m);
    case 'grass':
      return place(grassClump(i.s), m);
    case 'flowers':
      return place(flowers(), m);
  }
}

/** The edge as three meshes (back, left, right), flat-shaded like the farm's other trees and bushes. */
export function edgeMeshes(keep: Keep[]): THREE.Mesh[] {
  const by: Record<Side, Part[]> = { back: [], left: [], right: [] };
  const t = here().edgeTree;
  for (const i of edgePlan(keep)) by[sideOf(i.x)].push(...partsOf(i, t));
  const mat = vcMaterial(true);
  return (Object.keys(by) as Side[]).map(side => {
    const mesh = new THREE.Mesh(merge(by[side]), mat);
    mesh.name = `edge-${side}`;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.matrixAutoUpdate = false;
    return mesh;
  });
}
