# The plants on the 3D farm

The look and movement follow Dean's reference recording (2026-12-26): pointed leaves in two flat greens on dark soil,
big bright produce, and everything moving a little in the wind.

- `src/world/crops.ts` draws every plant: the six crops at five stages (`cropTile`), weeds, wild grass, the farm's
  tufts and the greenhouse plants. A leaf is a folded blade with a lit half and a shaded half (10 triangles).
- `src/world/sway.ts` is the wind. Each point carries `aSway` (lean, flutter, phase) and the material bends it in the
  vertex shader, so nothing is worked out per plant on the main thread. Shadows bend too (`swayDepth`).
- `engine.ts`: `pick` / `animatePicked` (harvested produce jumps out and flies to the farmer), `animateMotes` (bits of
  leaf on the wind), and the particle shapes in `buildParticles` (cubes, water drops, leaf flecks).
- Settings → Reduce motion, or the phone's own setting, stops the sway, the flying produce and the drifting leaves
  (`setStill`).

To add a crop: a function in `crops.ts` that returns its plant at each stage, its lean in `LEAN`, and what it looks
like picked in `pickedProduce`.
