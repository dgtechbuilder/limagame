/* Where the farmer stands to do each job by hand on the 3D farm (src/onsite): plain numbers, no three.js, so the
   game's rules can use them. Every spot is clear of the places that open a page when walked to (the pen gate, the
   coop door, the power gate, the Train spot, the house, the market: world/engine.ts PLACES), so doing a job never
   opens one by mistake. `face` is what the farmer turns to while working. */

import { COOP_AT, FISH_POND_AT, HOUSE_AT } from '../world/field';

export interface Spot {
  x: number;
  z: number;
  face?: { x: number; z: number };
}

const at = (x: number, z: number, fx?: number, fz?: number): Spot => ({ x, z, ...(fx !== undefined && fz !== undefined ? { face: { x: fx, z: fz } } : {}) });

/** The cow feeder: on the pen's front fence (z -11.6), in the bay between two posts, half in the pen and half out. */
export const FEEDER = { x: -14.82, z: -11.6 };

/** The cows' small shed, in the pen's top-left corner (back and west fences); the upgraded sheds stand here too. */
export const COW_SHED = { x: -19.45, z: -18.95 };
/** The cows' water trough, inside the pen's east fence (x -12.0), along it: filled over the fence from PEN.water. */
export const WATER_TROUGH = { x: -12.6, z: -15.6 };

/** The cow pen (fenced: the farmer works over the fence) and its feed store by the gate. */
export const PEN = {
  feedStore: at(-8.4, -10.6, -8.4, -12.2),
  // at the east end of the feeder, outside the fence, so the camera behind the farmer sees the feed go in
  trough: at(FEEDER.x + 1.2, -10.75, FEEDER.x + 0.3, FEEDER.z),
  milk: at(-13.2, -10.8, -13.2, -12.4),
  west: at(-19.0, -10.8, -19.0, -13.0),
  east: at(-11.1, -16.4, -13.0, -16.4),
  shed: at(-11.1, -18.8, COW_SHED.x, COW_SHED.z),
  // outside the east fence, facing the water trough over it
  water: at(-11.1, WATER_TROUGH.z, WATER_TROUGH.x, WATER_TROUGH.z),
};
/** Where a cow comes to be milked, inside the fence; and where the herd gathers at the feeder (heads over it). */
export const COW_MILK = { x: -13.2, z: -12.5 };
export const COW_TROUGH = { x: FEEDER.x, z: -12.3 };
/** Where a cow stands to drink, her head over the water trough. */
export const COW_WATER = { x: WATER_TROUGH.x - 1.25, z: WATER_TROUGH.z };

/** The chicken coop, its run and its feed bin: the coop stands right of the cow pen (world/field.ts COOP_AT), its run in
    front of it, its nest boxes along its right-hand wall, its feed bin behind it on the right. */
const CX = COOP_AT.x;
const CZ = COOP_AT.z;
const CFRONT = CZ + COOP_AT.d / 2;
export const COOP = {
  // in the run, in front of the coop's left half
  feed: at(CX - 0.6, CFRONT + 2.9, CX - 0.6, CFRONT + 1.8),
  drinker: at(CX + 1.4, CFRONT + 3.0, CX + 1.4, CFRONT + 1.8),
  nest: at(CX + COOP_AT.w / 2 + 0.75, CZ, CX + COOP_AT.w / 2 - 0.2, CZ),
  door: at(CX - 0.7, CFRONT + 0.9, CX - 0.7, CFRONT),
  west: at(CX - COOP_AT.w / 2 - 0.55, CZ, CX - COOP_AT.w / 2 + 0.2, CZ),
  feedBin: at(CX + COOP_AT.w / 2 + 0.9, CZ - 0.75, CX + COOP_AT.w / 2 + 0.9, CZ - 1.5),
};
/** The coop's feed bin, behind the coop on its right (the farmer scoops from it at COOP.feedBin). */
export const COOP_BIN = { x: CX + COOP_AT.w / 2 + 0.9, z: CZ - 1.5 };
/** Where the hens gather when fed. */
export const HEN_FEED = { x: CX - 0.6, z: CFRONT + 1.8 };
/** The fish pond (src/fish, world/field.ts FISH_POND_AT): the feeding spot at its right end (between the pond and the
    farmhouse), its front edge (the Secchi disc, the fingerlings in), its left end by the inlet (between the pond and the
    coop), and its back edge, where the bird net is checked and mended. */
const P = FISH_POND_AT;
export const FISH = {
  feed: at(P.x + P.w / 2 + 0.75, P.z, P.x + P.w / 2 - 0.2, P.z),
  front: at(P.x - 0.6, P.z + P.d / 2 + 0.95, P.x - 0.6, P.z + P.d / 2 - 0.2),
  left: at(P.x - P.w / 2 - 0.75, P.z + 0.3, P.x - P.w / 2 + 0.2, P.z + 0.3),
  net: at(P.x + 0.6, P.z - P.d / 2 - 0.95, P.x + 0.6, P.z - P.d / 2 + 0.2),
};

/** The power yard (src/power): beside each part, outside the fence's blocked ground. */
export const POWER_SPOTS = {
  panelsW: at(14.4, -15.6, 16.6, -15.6),
  panelsS1: at(16.6, -10.2, 16.6, -12.0),
  panelsS2: at(20.2, -10.2, 20.2, -12.0),
  inverter: at(16.2, -8.5, 16.2, -7.9),
  hut: at(16.2, -5.3, 16.2, -6.9),
  battery: at(18.6, -5.3, 18.6, -6.7),
  generator: at(20.4, -10.2, 20.4, -9.0),
  fuel: at(20.6, -5.3, 20.4, -6.6),
};
/** The first four light poles (the ones that carry a real light: world/engine.ts LAMPS), and a spot below each. */
export const LAMP_SPOTS: Spot[] = [
  { x: -2.4, z: -12.2 },
  { x: 2.4, z: -9.0 },
  { x: -12.4, z: -4.0 },
  { x: 12.0, z: -4.4 },
].map(l => at(l.x, l.z + 0.9, l.x, l.z));

/** Around the tractor, in its own frame: x to its right, z forward (World.tsx turns these into farm points). */
export const TRACTOR_SPOTS = {
  front: { x: 0, z: 2.4 },
  left: { x: -1.9, z: 0.2 },
  right: { x: 1.9, z: 0.2 },
  back: { x: 0, z: -2.4 },
};

/** The sheds' store (tools and bags go in here), the farm gate (deliveries), the water tank by the pond, the dog's kennel. */
export const STORE = at(-16.0, -3.6, -17.0, -2.8);
export const DELIVERY = at(3.4, 15.6, 3.4, 17.0);
/** beside the water tank on its stand by the pond (world/engine.ts WATER_TANK at 19.8, 3.9) */
export const TANK_SITE = at(18.0, 4.3, 19.8, 3.9);
export const KENNEL = at(HOUSE_AT.x - 4.4, HOUSE_AT.z + 3.0, HOUSE_AT.x - 4.4, HOUSE_AT.z + 1.8);
export const FENCE_SPOTS: Spot[] = [at(-3.2, 16.4, -3.2, 17.6), at(3.2, 16.4, 3.2, 17.6), at(21.0, -2.0, 22.4, -2.0)];

/** The greenhouse (src/greenhouse, world/field.ts GREENHOUSE_AT at -7.4, 13): its walls are solid, so the beds are
    watered from the front, through the open side panels, one spot in front of each pair of beds. */
export const GREENHOUSE_SPOTS: Spot[] = [at(-8.65, 10.4, -8.65, 12.1), at(-6.15, 10.4, -6.15, 12.1)];
