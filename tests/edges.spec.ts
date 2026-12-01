import { expect, test } from '@playwright/test';
import { BILLBOARDS } from '../src/world/engine';
import { FENCE, edgePlan } from '../src/world/edges';

/* The wild edge outside the back, left and right fences (src/world/edges.ts): sparse, the same every load, nothing
   inside the farm or on the strip south of it, and no tree or bush near a partner billboard. */

const keep = BILLBOARDS.map(b => ({ x: b.x, z: b.z, r: b.z < 0 ? 5 : 7 }));
const TALL = new Set(['tree', 'farmTree', 'tallTree', 'bush']);

test('the map edge: outside the fence, sparse, and clear of the billboards', () => {
  const plan = edgePlan(keep);
  expect(plan).toEqual(edgePlan(keep));
  // sparse: a few hundred light pieces, about a third of them trees
  expect(plan.length).toBeGreaterThan(120);
  expect(plan.length).toBeLessThan(400);
  const trees = plan.filter(i => /tree/i.test(i.kind));
  expect(trees.length).toBeGreaterThan(30);
  for (const i of plan) {
    const inside = i.x > FENCE.x0 && i.x < FENCE.x1 && i.z > FENCE.z0;
    expect(inside, `${i.kind} at ${i.x.toFixed(1)}, ${i.z.toFixed(1)}`).toBe(false);
    if (TALL.has(i.kind)) for (const k of keep) expect(Math.hypot(i.x - k.x, i.z - k.z)).toBeGreaterThanOrEqual(k.r);
  }
  // every edge gets some trees
  expect(trees.some(i => i.x < FENCE.x0)).toBe(true);
  expect(trees.some(i => i.x > FENCE.x1)).toBe(true);
  expect(trees.some(i => i.z < FENCE.z0 && i.x > FENCE.x0 && i.x < FENCE.x1)).toBe(true);
});
