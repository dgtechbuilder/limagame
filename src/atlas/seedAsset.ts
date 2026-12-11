import type { SeedId, ViewId } from './seedTypes';

/* Where the Seed Atlas's files live in this game: public/atlas/seeds/<seed>/ (copied from lima-seed-fork's
   public/seeds, the 1× pictures only). The seed files keep the Seed Atlas's own helper names. */

const BASE: string = (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? './';
const at = (seed: SeedId, file: string) => `${BASE}atlas/seeds/${seed}/${file}`;

export type IllustrationRole = 'hero' | 'plant' | 'storage' | 'germination' | 'geography' | 'uses' | 'seed';

export const img = (seed: SeedId, role: IllustrationRole) => at(seed, `${role}.webp`);
export const imgSet = (seed: SeedId, role: IllustrationRole) => `${img(seed, role)} 1x`;
export const model = (seed: SeedId, view: ViewId) => at(seed, `${seed}-${view}.glb`);
export const viewThumb = (seed: SeedId, view: ViewId) => at(seed, `view-${view}.webp`);
export const rowThumb = (seed: SeedId) => at(seed, 'seed.webp');
export const rowThumbSet = (seed: SeedId) => `${rowThumb(seed)} 1x`;
