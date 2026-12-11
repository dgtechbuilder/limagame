import type { ShelfId } from './types';

/* Which Farm word (src/learn/glossary.ts) has a 3D subject in the Farm atlas: its card offers "See it in 3D", and the
   subject's page lists its words. No 3D code here, so the glossary can import it without loading the atlas. */

export const SHELF_IDS: ShelfId[] = ['seeds', 'tools', 'machines', 'water', 'animals'];

/** Farm word → the atlas subject that shows it */
export const ATLAS_FOR_TERM: Record<string, { shelf: ShelfId; item: string }> = {
  certified: { shelf: 'seeds', item: 'maize' },
  opv: { shelf: 'seeds', item: 'maize' },
  tasseling: { shelf: 'seeds', item: 'maize' },
  saved: { shelf: 'seeds', item: 'bean' },
  intercrop: { shelf: 'seeds', item: 'bean' },
  hoe: { shelf: 'tools', item: 'hoe' },
  spade: { shelf: 'tools', item: 'spade' },
  rake: { shelf: 'tools', item: 'rake' },
  sickle: { shelf: 'tools', item: 'sickle' },
  wateringCan: { shelf: 'tools', item: 'watering-can' },
  knapsack: { shelf: 'tools', item: 'knapsack' },
  battery: { shelf: 'tools', item: 'knapsack' },
  wheelbarrow: { shelf: 'tools', item: 'wheelbarrow' },
  tractor: { shelf: 'machines', item: 'tractor' },
  standard: { shelf: 'machines', item: 'tractor' },
  fourwd: { shelf: 'machines', item: 'tractor' },
  hp: { shelf: 'machines', item: 'tractor' },
  implement: { shelf: 'machines', item: 'disc-plough' },
  plough: { shelf: 'machines', item: 'disc-plough' },
  harrow: { shelf: 'machines', item: 'disc-harrow' },
  trailer: { shelf: 'machines', item: 'trailer' },
  tank: { shelf: 'water', item: 'water-tank' },
  gutters: { shelf: 'water', item: 'water-tank' },
  drip: { shelf: 'water', item: 'drip-kit' },
  solar: { shelf: 'water', item: 'solar-panel' },
  silo: { shelf: 'water', item: 'metal-silo' },
  zeroGrazing: { shelf: 'animals', item: 'dairy-cow' },
  dairyMeal: { shelf: 'animals', item: 'dairy-cow' },
  napier: { shelf: 'animals', item: 'dairy-cow' },
  layersMash: { shelf: 'animals', item: 'laying-hen' },
  litter: { shelf: 'animals', item: 'laying-hen' },
};

/** The Farm words that point at one subject */
export const termsFor = (shelf: ShelfId, item: string) =>
  Object.entries(ATLAS_FOR_TERM)
    .filter(([, a]) => a.shelf === shelf && a.item === item)
    .map(([t]) => t);
