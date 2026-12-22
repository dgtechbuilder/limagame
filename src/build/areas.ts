/* The areas of the farm the player builds. A new game walks in on a partly built farm, watches a locust swarm and the
   fires after it take everything (src/world/raid.ts), and builds the farm again one area at a time: walk to a
   cleared site on the 3D farm, press Build, pay, and it goes up.

   GameState.areas lists what stands now. Missing means every area stands: games saved before this, the play-tests'
   jump-to states and the demo farm (demo.ts). The farmhouse, the tool shed, the garage, the seed stores, the water
   tank and the fields' soil always stay, so the farm can always be worked. The first area is free, so a player can
   never be stuck without a stall to sell at.

   No screens here, so the saved game can use it. Money is stored money (src/money.ts: 1 = KSh 10). */

import type { Action, GameState, Modal } from '../state';
import type { Place } from '../world/field';

export type AreaId = 'market' | 'coop' | 'pen' | 'fishpond' | 'forest' | 'storehouse' | 'greenhouse' | 'restaurant' | 'power';

export interface Area {
  id: AreaId;
  name: string;
  emoji: string;
  /** stored money */
  price: number;
  /** what it brings to the farm, for the build card */
  gives: string;
  /** its white squares on the farm: the first is where it is built from */
  places: Place[];
  /** the ground it stands on */
  site: { x0: number; z0: number; x1: number; z1: number };
}

/** In the order the farm suggests building them. */
export const AREAS: Area[] = [
  { id: 'market', name: 'Market stall', emoji: '🌽', price: 0, gives: 'Sell your harvest to customers every day. Your neighbours bring the timber, so this one is free', places: ['market'], site: { x0: -2.6, z0: 14.2, x1: 2.6, z1: 16.9 } },
  { id: 'coop', name: 'Chicken coop', emoji: '🐔', price: 400, gives: 'A home for your hens, and eggs to sell each day', places: ['coop'], site: { x0: -9.8, z0: -20.4, x1: -6.0, z1: -17.4 } },
  { id: 'pen', name: 'Cow pen', emoji: '🐄', price: 1200, gives: 'Fences, a trough and a small shed for your cows, and milk to sell each day', places: ['pen'], site: { x0: -21.2, z0: -20.2, x1: -12.2, z1: -11.8 } },
  { id: 'fishpond', name: 'Fish pond', emoji: '🐟', price: 800, gives: 'A lined pond under a bird net, ready for tilapia', places: ['fishpond'], site: { x0: -4.1, z0: -18.9, x1: 0.7, z1: -15.3 } },
  { id: 'forest', name: 'Mini forest', emoji: '🌳', price: 300, gives: 'Native trees that store carbon and earn climate pay, with room to plant more', places: ['forest', 'planting'], site: { x0: 15.0, z0: 5.0, x1: 21.8, z1: 16.4 } },
  { id: 'storehouse', name: 'Storehouse', emoji: '📦', price: 1500, gives: 'Shelves and a cold room: food stays fresh longer, or becomes sauce, jam and flour', places: ['storehouse', 'storage'], site: { x0: 4.8, z0: 11.0, x1: 13.0, z1: 15.0 } },
  { id: 'greenhouse', name: 'Greenhouse', emoji: '🍅', price: 2500, gives: 'Four beds under glass for tomatoes, peppers, cucumbers and strawberries', places: ['greenhouse'], site: { x0: -10.0, z0: 11.0, x1: -4.8, z1: 15.0 } },
  { id: 'restaurant', name: 'Restaurant', emoji: '🍲', price: 2500, gives: 'Cook what you grow into meals and serve them to customers', places: ['restaurant'], site: { x0: -20.5, z0: 10.6, x1: -12.9, z1: 16.2 } },
  { id: 'power', name: 'Power yard', emoji: '⚡', price: 1500, gives: 'A fenced yard with solar racks, ready for panels, a battery and lights', places: ['power'], site: { x0: 14.8, z0: -18.4, x1: 21.8, z1: -5.0 } },
];
export const AREA_IDS = AREAS.map(a => a.id);
export const areaOf = (id: AreaId) => AREAS.find(a => a.id === id)!;
/** The area a white square belongs to, or null for one that always stands (the farmhouse, the seed stores…). */
export const areaAt = (p: Place): Area | null => AREAS.find(a => a.places.includes(p)) ?? null;

/** What stands on the partly built farm a new player walks in on, before the locusts come. */
export const BEFORE_RAID: AreaId[] = ['market', 'coop', 'pen', 'fishpond', 'forest'];
/** Points for each area built. */
export const BUILD_POINTS = 25;

type Built = Pick<GameState, 'areas'>;
export const builtAreas = (s: Built): AreaId[] => s.areas ?? AREA_IDS;
export const isBuilt = (s: Built, id: AreaId) => !s.areas || s.areas.includes(id);
/** The next area to build, or null once the whole farm stands. */
export const nextArea = (s: Built): Area | null => AREAS.find(a => !isBuilt(s, a.id)) ?? null;

/** The area a screen needs, or null when it opens on any farm. */
export function areaOfModal(s: Built, m: Modal): AreaId | null {
  switch (m.kind) {
    case 'power':
    case 'greenhouse':
    case 'storehouse':
    case 'forest':
      return m.kind;
    case 'fish':
      return 'fishpond';
    case 'serve':
      return m.shop;
    case 'market':
      return m.tab === 'nutrition' ? null : m.tab === 'restaurant' ? 'restaurant' : 'market';
    case 'animals':
      if (m.tab === 'coop') return 'coop';
      if (m.tab === 'shed') return 'pen';
      // the animals' page opens once either enclosure stands
      return isBuilt(s, 'pen') || isBuilt(s, 'coop') ? null : 'coop';
    default:
      return null;
  }
}

/** The area an action works in. */
function areaOfAction(s: Built, a: Action): AreaId | null {
  switch (a.type) {
    case 'open':
      return areaOfModal(s, a.modal);
    case 'herdBuy':
      return a.n <= 0 ? null : a.group === 'cows' ? 'pen' : a.group === 'hens' ? 'coop' : 'fishpond';
    case 'herdSet':
      return a.cows > 0 && !isBuilt(s, 'pen') ? 'pen' : a.hens > 0 && !isBuilt(s, 'coop') ? 'coop' : null;
    case 'fishStock':
    case 'fishTask':
      return 'fishpond';
    case 'coopBuild':
      return 'coop';
    case 'shedBuild':
      return 'pen';
    default:
      return null;
  }
}

/** Why an action cannot be done on this farm yet: its area is not built. Null when it can. */
export function areaBlock(s: Built, a: Action): string | null {
  if (!s.areas) return null;
  const id = areaOfAction(s, a);
  return id && !isBuilt(s, id) ? `Build the ${areaOf(id).name.toLowerCase()} first: walk to its site on the farm` : null;
}
