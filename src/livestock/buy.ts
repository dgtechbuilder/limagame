/* Buying the animals at their enclosures. A new game walks onto the 3D farm (after the first session's harvest review)
   with an empty cow pen and an empty coop: the farmer walks to each one, buys the animals there, and watches them
   come in. Saves from before keep the animals they have. Buying at an enclosure is the herd's own `herdBuy` action,
   done at once (the farmer is already standing there), not the walk to the farm gate that Animals › Herd sends. */

import { WATER } from '../water/config';
import type { TankState } from '../water/model';
import type { Place } from '../world/field';
import { LIFE } from './config';

/** The animals bought at an enclosure here: the cows at the pen, the hens at the coop. */
export type BuyGroup = 'cows' | 'hens';

export interface BuyInfo {
  group: BuyGroup;
  /** one animal, and more than one */
  one: string;
  many: string;
  /** the enclosure, on the farm and in words */
  place: Place;
  where: string;
  emoji: string;
  /** stored money for one animal */
  price: number;
  /** how many the card offers first: the farm's old starting herd */
  start: number;
  max: number;
  /** what one animal gives, for the card */
  gives: string;
}

export const BUY: Record<BuyGroup, BuyInfo> = {
  cows: {
    group: 'cows',
    one: 'cow',
    many: 'cows',
    place: 'pen',
    where: 'the cow pen',
    emoji: '🐄',
    price: LIFE.price.cow,
    start: WATER.herd.cows,
    max: WATER.herd.maxCows,
    gives: `About ${LIFE.milk.perCow} L of milk a day each, fed, watered and milked`,
  },
  hens: {
    group: 'hens',
    one: 'hen',
    many: 'hens',
    place: 'coop',
    where: 'the chicken coop',
    emoji: '🐔',
    price: LIFE.price.hen,
    start: WATER.herd.hens,
    max: WATER.herd.maxHens,
    gives: `Close to an egg a day each, fed and watered`,
  },
};

/** The order the enclosures are visited in: the pen, then the coop. */
export const BUY_ORDER: BuyGroup[] = ['cows', 'hens'];

/** The enclosures still to stock for the first time (a new game's empty pen and coop), in the order to visit them. */
export const toBuyOf = (t: Pick<TankState, 'toBuy'> | undefined): BuyGroup[] => BUY_ORDER.filter(g => t?.toBuy?.includes(g));

/** The farm as a new game finds it on walking in: no cows, no hens, each enclosure waiting for its first animals. */
export const emptyHerd = (t: TankState): TankState => ({ ...t, herd: { cows: 0, hens: 0 }, toBuy: [...BUY_ORDER], cowsGiven: true });

/** How many the buy card can offer: the room left, and what the money covers. */
export function buyRoom(group: BuyGroup, have: number, coins: number) {
  const b = BUY[group];
  return Math.max(0, Math.min(b.max - have, Math.floor(coins / b.price)));
}
