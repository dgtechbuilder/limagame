import { SEEDS_SHELF } from './seeds';
import { TOOLS_SHELF } from './tools';
import { MACHINES_SHELF } from './machines';
import { WATER_SHELF } from './water';
import { ANIMALS_SHELF } from './animals';
import type { Shelf, ShelfId, Subject } from './types';

/* Every shelf of the Farm atlas, in the order of its tabs. */
export const SHELVES: Shelf[] = [SEEDS_SHELF, TOOLS_SHELF, MACHINES_SHELF, WATER_SHELF, ANIMALS_SHELF];

export const shelfOf = (id: ShelfId): Shelf => SHELVES.find(s => s.id === id) ?? SHELVES[0];
export const subjectOf = (shelf: ShelfId, item: string): Subject | undefined => shelfOf(shelf).subjects.find(s => s.id === item);
