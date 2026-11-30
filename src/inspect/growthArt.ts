import type { Growth, Stage } from './growth';

/** Each crop's picture at each stage of growth (cut from Dean's pictures; see growth.ts). Kept apart from growth.ts so
    the game's rules load without the pictures (the play-tests import them in Node). */
const files = import.meta.glob('./art/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

export const artOf = (g: Growth, stage: Stage): string => files[`./art/${g.art}-${stage}.webp`];
