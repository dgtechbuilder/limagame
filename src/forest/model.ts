/* The mini forest: 10 acres at the bottom right of the farm, below the pond, planted with trees, bushes and grasses
   that are native to most of Africa. Each plant has its own stand (an area of the forest), its own card (what it is,
   what it gives, what it does for the climate) and its own harvests:

   - A crop (fruit, pods, nuts, leaves, cut grass) is taken and the plant lives on. It grows back in a few farm days;
     a cut grass or a cut bush stores less carbon until it does. The carbon in the crop goes back to the air within
     weeks (it is eaten or burned), but it was never counted as credits, so no credits are lost.
   - Felling (poles, timber, firewood, charcoal) is worth far more money once, and only once the stand is fully grown.
     The carbon in the wood goes back into the air (timber keeps some of it locked up for years), the credits for that
     carbon are cancelled (a "reversal", as in a real carbon project), and the stand starts again from seedlings,
     storing a fraction of what it did until it is grown again. Before a sale the player sees the money against the
     carbon, the credits and what else the land loses.

   The carbon rates are from the published figures named in SOURCES, turned into kg CO₂ an acre a day (C × 44/12,
   dry matter × 0.47 carbon, 2.471 acres a hectare, 365 days). Prices and growing times are estimates (the game's farm
   day is a shortened season). No pictures or screens here (Forest.tsx), so the saved game can use it. Money is stored
   money (src/money.ts: 1 = KSh 10). */

import { place } from '../region/model';

/* ---------------- sources ---------------- */

export interface ForestSource {
  name: string;
  url: string;
  /** the figure the rate is taken from, in the source's own words */
  figure: string;
}

export const SOURCES = {
  youngForest: {
    name: 'Requena Suarez et al. 2019, Global Change Biology: IPCC default rates refined from forest plots',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6852081/',
    figure: 'Young secondary forest in Africa (20 years or less) gains 7.6 t of above-ground biomass a hectare a year (median 3.5)',
  },
  agroforestry: {
    name: 'IPCC Special Report on Land Use (2000), fact sheet: from low-productivity croplands to agroforestry in Africa',
    url: 'https://archive.ipcc.ch/ipccreports/sres/land_use/index.php?idp=187',
    figure: 'Trees on African farms store 1.2 to 5.1 t of carbon a hectare a year, most often 3.1; tree fallows (Sesbania) about 1.5',
  },
  grassland: {
    name: 'Tessema et al. 2020, Grassland Research: soil carbon in East African grasslands (23 studies, 6 countries)',
    url: 'https://livestock.cgiar.org/node/2079',
    figure: 'Grassland soils store 0.1 to 3.1 t of carbon a hectare a year, depending on how they are managed',
  },
  baobab: {
    name: 'Aboveground carbon in Adansonia digitata (baobab), Mpwapwa, Tanzania (Int. J. of Engineering, Science and Technology)',
    url: 'https://ajol.info/index.php/ijest/article/view/241652',
    figure: 'A grown baobab holds 2.8 to 3.5 t of carbon above the ground (about 10 to 13 t of CO₂)',
  },
  treeDb: {
    name: 'World Agroforestry (ICRAF), Agroforestree Database: how each tree is raised, planted and used',
    url: 'https://apps.worldagroforestry.org/treedb/',
    figure: 'Species sheets for over 600 farm trees: seed treatment, nursery, planting, uses and where each grows',
  },
  temperate: {
    name: 'Udawatta and Jose 2012, Agroforestry Systems: agroforestry strategies to sequester carbon in temperate North America',
    url: 'https://doi.org/10.1007/s10457-012-9561-1',
    figure: 'Trees on North American farms store about 2.6 (riparian buffers), 3.4 (alley cropping), 6.1 (silvopasture) and 6.4 (windbreaks) t of carbon a hectare a year',
  },
  croton: {
    name: 'World Agroforestry (ICRAF), Agroforestree Database: Croton megalocarpus',
    url: 'https://apps.worldagroforestry.org/treedb2/AFTPDFS/Croton_megalocarpus.PDF',
    figure: 'A hardy, fast-growing pioneer tree, 15 to 35 m tall; its nuts are 50% protein and up to 32% oil',
  },
} satisfies Record<string, ForestSource>;

/** kg CO₂ an acre a day from t of carbon a hectare a year. */
export const fromCarbon = (tC: number) => Math.round(((tC * 1000 * 44) / 12 / 2.471 / 365) * 10) / 10;
/** kg CO₂ an acre a day from t of dry matter a hectare a year (47% carbon, the IPCC factor). */
export const fromBiomass = (tDm: number) => fromCarbon(tDm * 0.47);

/* ---------------- the plants ---------------- */

export type PlantKind = 'tree' | 'bush' | 'grass';
export type PlantId = 'croton' | 'markhamia' | 'acacia' | 'baobab' | 'sesbania' | 'carissa' | 'vernonia' | 'napier' | 'brachiaria' | 'rhodes';

export interface ForestCrop {
  /** the button: "Pick the fruit" */
  verb: string;
  /** what is sold: "baobab fruit powder" */
  what: string;
  price: number;
  /** farm days before it can be taken again */
  every: number;
  /** what the plant stores, as a share of its full rate, until the crop grows back (1: nothing changes) */
  drop: number;
  /** what taking it does, in a line */
  note: string;
}

export interface ForestFell {
  verb: string;
  what: string;
  price: number;
  /** the share of the wood's carbon kept out of the air for years (timber and poles), 0 for firewood or charcoal */
  keeps: number;
  /** where that carbon stays: "the poles" */
  keptIn?: string;
  /** extra CO₂ the making gives off, as a share of the wood's (a charcoal kiln burns much of the wood) */
  extra?: number;
  /** what the land loses until it grows again */
  losses: string[];
}

export interface Plant {
  id: PlantId;
  kind: PlantKind;
  name: string;
  /** the Latin name and names on the farm */
  latin: string;
  local: string;
  /** what it is, where it grows, what it gives */
  what: string;
  /** its good for the land and the climate, beyond carbon */
  good: string[];
  /** kg CO₂ an acre a day when fully grown, and where the figure comes from */
  kgDay: number;
  source: keyof typeof SOURCES;
  /** how the rate was worked out from the source (or "estimate" and why) */
  how: string;
  estimate?: true;
  /** in real life: how long it takes to grow, and what a grown one holds */
  real: string;
  /** in real life, its age in years when it is felled or fully grown (for the real-life carbon figure) */
  years: number;
  /** acres of the mini forest it stands on */
  acres: number;
  /** farm days from seedlings to fully grown (and ready to fell) */
  grow: number;
  crop: ForestCrop;
  fell: ForestFell | null;
  /** why it cannot be felled, when it cannot */
  noFell?: string;
  /** its Farm words card (learn/glossary.ts) */
  term: string;
  color: string;
}

const TREE_LOSSES = ['Birds, bees and the insects that eat crop pests lose their home', 'Bare ground washes away in the rains until roots hold it again', 'Less shade and shelter from the wind for the farm'];

export const PLANTS: Plant[] = [
  /* ---------------- trees ---------------- */
  {
    id: 'croton', kind: 'tree', name: 'Croton', latin: 'Croton megalocarpus', local: 'Mukinduri, musine, msenefu', term: 'croton', color: '#4f9450',
    what: 'A fast, hardy tree of East and Central Africa, and a native choice in place of grevillea (from Australia). Its nuts feed hens and make oil; its hard wood makes poles and timber.',
    good: ['Grows fast on poor, dry ground', 'Nuts are 50% protein: poultry feed and oil for biofuel', 'Shade, a windbreak and bee forage'],
    kgDay: fromBiomass(7.6), source: 'youngForest', how: '7.6 t biomass a hectare a year × 0.47 carbon × 44/12 ÷ 2.471 acres ÷ 365 days',
    real: 'Ready for poles in 8 to 10 years; grows 15 to 35 m tall',
    years: 8, acres: 2.5, grow: 14,
    crop: { verb: 'Gather the nuts', what: 'croton nuts for poultry feed and oil', price: 420, every: 6, drop: 1, note: 'The nuts fall by themselves: gathering them does not touch the tree.' },
    fell: { verb: 'Fell for poles', what: 'building poles and firewood', price: 1800, keeps: 0.4, keptIn: 'the poles', losses: TREE_LOSSES },
  },
  {
    id: 'markhamia', kind: 'tree', name: 'Nile tulip', latin: 'Markhamia lutea', local: 'Siala, mubiru', term: 'markhamia', color: '#3f7f47',
    what: 'A tall, narrow tree with yellow trumpet flowers, native from Kenya to Ghana. Farmers grow it along boundaries and among crops for straight poles and timber, a native choice in place of grevillea.',
    good: ['Narrow crown: little shade on the crops beside it', 'Straight poles that termites leave alone', 'Leaves for mulch, flowers for bees'],
    kgDay: fromCarbon(3.1), source: 'agroforestry', how: '3.1 t carbon a hectare a year (the most common figure for trees on African farms) × 44/12 ÷ 2.471 ÷ 365',
    real: 'Ready for timber in 10 to 15 years',
    years: 12, acres: 2, grow: 16,
    crop: { verb: 'Prune for firewood', what: 'side branches for firewood', price: 160, every: 8, drop: 0.85, note: 'Pruning the side branches grows a straighter trunk; it stores a little less until the branches grow back.' },
    fell: { verb: 'Fell for timber', what: 'timber and poles', price: 1600, keeps: 0.5, keptIn: 'the timber', losses: TREE_LOSSES },
  },
  {
    id: 'acacia', kind: 'tree', name: 'Umbrella thorn acacia', latin: 'Vachellia tortilis (Acacia tortilis)', local: 'Mgunga, olgorete', term: 'acacia', color: '#6aac5c',
    what: 'The flat-topped thorn tree of the African savanna, from the Sahel to South Africa. Its roots fix nitrogen from the air and its pods feed goats in the dry season.',
    good: ['Fixes nitrogen: grass and crops under it grow better', 'Pods are dry-season fodder for goats and cows', 'Lives through long droughts'],
    kgDay: fromCarbon(1.2), source: 'agroforestry', how: '1.2 t carbon a hectare a year, the low end for trees on farms: it grows slowly on dry land',
    real: 'Grows slowly: decades to full size, and lives over 100 years',
    years: 20, acres: 1, grow: 18,
    crop: { verb: 'Collect the pods', what: 'pods for goat fodder', price: 260, every: 5, drop: 1, note: 'The pods drop in the dry season: collecting them leaves the tree as it was.' },
    fell: { verb: 'Fell for charcoal', what: 'charcoal', price: 900, keeps: 0, extra: 0.25, losses: ['Charcoal puts all of the tree’s carbon in the air, and the kiln more', ...TREE_LOSSES] },
  },
  {
    id: 'baobab', kind: 'tree', name: 'Baobab', latin: 'Adansonia digitata', local: 'Mbuyu, kuka', term: 'baobab', color: '#9a7a55',
    what: 'The great bottle-trunked tree of Africa’s dry lands, from Senegal to Mozambique. It lives for many hundreds of years; its fruit is a dry powder rich in vitamin C, and its leaves are cooked as a vegetable.',
    good: ['Fruit powder and leaves to eat and sell, every year for centuries', 'Its trunk stores water through the dry season', 'Home to bats, birds and bees'],
    kgDay: 3, source: 'baobab', how: 'Estimate: a baobab grows very slowly, but a grown one holds 10 to 13 t of CO₂ in its trunk and branches', estimate: true,
    real: 'Fruits after 8 to 20 years and lives for over 1,000; a grown tree holds 10 to 13 t of CO₂',
    years: 50, acres: 1, grow: 30,
    crop: { verb: 'Pick the fruit', what: 'baobab fruit powder', price: 620, every: 7, drop: 1, note: 'Picking the fruit leaves the tree standing: it fruits again next season, for centuries.' },
    fell: null,
    noFell: 'Baobabs are protected in much of Africa, and one tree holds 10 to 13 t of CO₂: worth far more standing than felled.',
  },
  /* ---------------- bushes ---------------- */
  {
    id: 'sesbania', kind: 'bush', name: 'Sesbania', latin: 'Sesbania sesban', local: 'Mwethia, river bean', term: 'sesbania', color: '#5c9a43',
    what: 'A fast, soft-wooded bush native across Africa, grown as a tree fallow: two years of sesbania brings tired soil back. Its leaves are protein-rich fodder, its stems firewood.',
    good: ['Fixes nitrogen: maize after it can yield about 6 t a hectare', 'Leaves feed cows and goats', 'Cut, it sprouts again from the stump'],
    kgDay: fromCarbon(1.5), source: 'agroforestry', how: '1.5 t carbon a hectare a year for tree fallows such as sesbania × 44/12 ÷ 2.471 ÷ 365',
    real: 'Grows 3 to 4 m in a year; cut for fodder every few months',
    years: 2, acres: 1, grow: 6,
    crop: { verb: 'Cut for fodder', what: 'leafy stems for fodder', price: 300, every: 4, drop: 0.6, note: 'It sprouts again from the cut stems; it stores less until it grows back.' },
    fell: { verb: 'Uproot for firewood', what: 'firewood', price: 320, keeps: 0, losses: ['The nitrogen it fixed for the soil stops', 'Bare ground until it is planted again'] },
  },
  {
    id: 'carissa', kind: 'bush', name: 'Carissa', latin: 'Carissa spinarum (C. edulis)', local: 'Mtanda-mboo, agam', term: 'carissa', color: '#4f9450',
    what: 'A thorny evergreen bush found across Africa’s dry bush and forest edges, with sweet purple berries that children pick and markets sell. Planted close, it makes a living hedge.',
    good: ['Sweet berries to eat and sell', 'A thorny hedge that keeps goats out', 'Roots hold the soil on slopes'],
    kgDay: 3, source: 'agroforestry', how: 'Estimate: a slow bush stores less than farm trees (1.2 t carbon a hectare a year at the least), about 0.75 t', estimate: true,
    real: 'Berries from the third year; lives for decades',
    years: 5, acres: 0.5, grow: 10,
    crop: { verb: 'Pick the berries', what: 'carissa berries', price: 200, every: 4, drop: 1, note: 'Picking the berries leaves the bush as it was.' },
    fell: null,
    noFell: 'Its wood is small and thorny: it is worth more for its berries and as a hedge.',
  },
  {
    id: 'vernonia', kind: 'bush', name: 'Bitter leaf', latin: 'Vernonia amygdalina', local: 'Mululuza, ewuro, grawa', term: 'vernonia', color: '#6aac5c',
    what: 'A bush native across tropical Africa whose bitter leaves are cooked as a vegetable in West Africa and used as a medicine in the east. Bees love its flowers.',
    good: ['Leaves to cook and sell, picked again and again', 'A traditional medicine plant', 'Flowers for bees'],
    kgDay: 3, source: 'agroforestry', how: 'Estimate: a small bush stores less than farm trees (1.2 t carbon a hectare a year at the least), about 0.75 t', estimate: true,
    real: 'Leaves can be picked from the first year',
    years: 3, acres: 0.5, grow: 8,
    crop: { verb: 'Pick the leaves', what: 'bitter leaf for the market', price: 150, every: 3, drop: 0.8, note: 'Picking the leaves slows it a little until new ones grow.' },
    fell: null,
    noFell: 'It is grown for its leaves: cutting it down gives almost nothing.',
  },
  /* ---------------- grasses ---------------- */
  {
    id: 'napier', kind: 'grass', name: 'Napier grass', latin: 'Cenchrus purpureus (Pennisetum purpureum)', local: 'Elephant grass, mabingo', term: 'napier', color: '#79b457',
    what: 'A tall grass native to Africa’s wet grasslands, and the main cut fodder for dairy cows in East Africa. It also traps the stem borer moth away from maize (push-pull).',
    good: ['The most fodder of any grass: feeds the cows', 'Its roots hold the soil on terraces', 'A trap crop for stem borers beside maize'],
    kgDay: fromCarbon(1), source: 'grassland', how: '1 t carbon a hectare a year into the soil, in the 0.1 to 3.1 t range for East African grassland × 44/12 ÷ 2.471 ÷ 365',
    real: 'Cut every 6 to 8 weeks, for 5 years or more',
    years: 5, acres: 0.5, grow: 4,
    crop: { verb: 'Cut and sell', what: 'bundles of cut fodder', price: 380, every: 3, drop: 0.5, note: 'The roots stay alive and it grows back; until it does it stores half as much.' },
    fell: null,
    noFell: 'Grass is cut, not felled: its roots stay alive and keep the soil’s carbon.',
  },
  {
    id: 'brachiaria', kind: 'grass', name: 'Brachiaria', latin: 'Urochloa (Brachiaria) brizantha', local: 'Signal grass, palisade grass', term: 'brachiaria', color: '#6aa94f',
    what: 'A grass from the savannas of East and Central Africa, grown across the tropics for its deep roots and drought-hardy leaves.',
    good: ['Deep roots put carbon deep in the soil', 'Stays green into the dry season', 'Good grazing and hay'],
    kgDay: fromCarbon(1), source: 'grassland', how: '1 t carbon a hectare a year into the soil, in the 0.1 to 3.1 t range for East African grassland',
    real: 'Grazed or cut every 4 to 6 weeks',
    years: 5, acres: 0.5, grow: 4,
    crop: { verb: 'Cut for hay', what: 'hay', price: 320, every: 3, drop: 0.5, note: 'The roots stay alive and it grows back; until it does it stores half as much.' },
    fell: null,
    noFell: 'Grass is cut, not felled: its roots stay alive and keep the soil’s carbon.',
  },
  {
    id: 'rhodes', kind: 'grass', name: 'Rhodes grass', latin: 'Chloris gayana', local: 'Kapsabet grass', term: 'rhodes', color: '#9ccb74',
    what: 'A fine, leafy grass native to Africa, spreading by runners. Farmers sow it to bring bare, overgrazed land back and bale it as hay.',
    good: ['Runners cover bare ground fast', 'The most baled hay grass in Kenya', 'Handles salty and dry soil'],
    kgDay: fromCarbon(0.5), source: 'grassland', how: '0.5 t carbon a hectare a year into the soil: a lighter grass, low in the 0.1 to 3.1 t range',
    real: 'Baled two or three times a year',
    years: 5, acres: 0.5, grow: 4,
    crop: { verb: 'Bale the hay', what: 'bales of hay', price: 280, every: 3, drop: 0.5, note: 'The runners grow back from the roots; until they do it stores half as much.' },
    fell: null,
    noFell: 'Grass is cut, not felled: its roots stay alive and keep the soil’s carbon.',
  },
];

export const plantOf = (id: PlantId) => PLANTS.find(p => p.id === id)!;
/** The mini forest page's tabs: the grown stands by kind, and the planting ground. */
export type ForestTab = PlantKind | 'plant';
export const KINDS: { id: PlantKind; label: string; icon: string }[] = [
  { id: 'tree', label: 'Trees', icon: '🌳' },
  { id: 'bush', label: 'Bushes', icon: '🌿' },
  { id: 'grass', label: 'Grasses', icon: '🌾' },
];

export const FOREST = {
  acres: 10,
  /** a felled stand starts again from seedlings at this share of its full rate */
  seedling: 0.15,
  /** points for a harvest, and for keeping a stand standing after seeing what felling would do */
  cropPoints: 10,
  keepPoints: 15,
  /** harvests kept in the log */
  keep: 20,
};

/** In real life: tonnes of CO₂ an acre of it holds at its harvest age (its rate over the years it took to grow). */
export const realTonnes = (p: Plant) => Math.round((p.kgDay * 365 * p.years) / 100) / 10;
/** A real carbon price for nature-based credits: US$ a tonne of CO₂ (the same as a TemoLima credit, climate/land.ts). */
export const REAL_PRICE_USD = 25;

/** kg CO₂ the whole mini forest stores a day when every stand is grown. */
export const FOREST_FULL = PLANTS.reduce((n, p) => n + p.kgDay * p.acres, 0);

/* ---------------- the stands ---------------- */

export interface Stand {
  id: PlantId;
  /** the farm day it was replanted after felling (null: grown, as the forest stood when the farm opened) */
  planted: number | null;
  /** the farm day its crop can be taken again (0: now) */
  cropAt: number;
  /** kg CO₂ it has stored and been credited for since the farm opened */
  credited: number;
  /** money it has earned, and how many times it was felled */
  earned: number;
  felled: number;
}

export interface ForestLog {
  day: number;
  id: PlantId;
  kind: 'crop' | 'fell' | 'keep';
  coins: number;
  /** kg CO₂ back in the air, and credits cancelled (felling) */
  co2: number;
  credits: number;
}

export interface ForestState {
  stands: Record<PlantId, Stand>;
  /** newest first */
  log: ForestLog[];
  /** the planting ground's holes, top half of the forest: the tree planted in each (null: still an empty hole) */
  holes: (Planting | null)[];
}

const grownStand = (id: PlantId): Stand => ({ id, planted: null, cropAt: 0, credited: 0, earned: 0, felled: 0 });
const emptyHoles = () => Array.from({ length: PLANTING.holes }, () => null);
export const newForest = (): ForestState => ({ stands: Object.fromEntries(PLANTS.map(p => [p.id, grownStand(p.id)])) as Record<PlantId, Stand>, log: [], holes: emptyHoles() });
/** A saved forest made whole. Saves from before the planting ground keep their grown stands (the lower half) and get
    the top half as empty holes, ready for the first tree. */
export function forestOf(f: Partial<ForestState> | undefined): ForestState {
  const base = newForest();
  const stands = { ...base.stands };
  for (const p of PLANTS) stands[p.id] = { ...base.stands[p.id], ...(f?.stands?.[p.id] ?? {}) };
  const holes: (Planting | null)[] = emptyHoles();
  (f?.holes ?? []).slice(0, PLANTING.holes).forEach((h, i) => (holes[i] = h && SAPLINGS.some(t => t.id === h.id) ? h : null));
  return { stands, log: f?.log ?? [], holes };
}

/** How grown a stand is, 0 to 1: a felled stand starts at the seedling share and is grown after its growing days. */
export function grownOf(st: Stand, day: number): number {
  if (st.planted === null) return 1;
  const p = plantOf(st.id);
  return Math.min(1, FOREST.seedling + (1 - FOREST.seedling) * Math.max(0, day - st.planted) / p.grow);
}
export const isGrown = (st: Stand, day: number) => grownOf(st, day) >= 1;
/** The farm day a stand is grown again. */
export const grownOn = (st: Stand) => (st.planted === null ? 0 : st.planted + plantOf(st.id).grow);

/** kg CO₂ a stand stores a day now: its rate, how grown it is, and less while a cut crop grows back. */
export function standRate(st: Stand, day: number): number {
  const p = plantOf(st.id);
  const cut = day < st.cropAt ? p.crop.drop : 1;
  return p.kgDay * p.acres * grownOf(st, day) * cut;
}

/** kg CO₂ the mini forest stores a day now: its grown stands, and the trees planted in the top half as they grow. */
export const forestRate = (f0: Partial<ForestState> | undefined, day: number) => {
  const f = forestOf(f0);
  return PLANTS.reduce((n, p) => n + standRate(f.stands[p.id], day), 0) + plantedRate(f, day);
};

export type StandStatus = 'ready' | 'growing' | 'regrowing';
/** Ready: its crop can be taken. Regrowing: its crop grows back. Growing: felled, growing from seedlings. */
export function standStatus(st: Stand, day: number): StandStatus {
  if (!isGrown(st, day) && plantOf(st.id).kind === 'tree') return 'growing';
  return day >= st.cropAt ? 'ready' : 'regrowing';
}

/** Days credited to the forest (the daily climate payment, climate/track.ts): each stand's share of the kg stored. */
export function creditForest(f0: Partial<ForestState> | undefined, day: number, days: number): ForestState {
  const f = forestOf(f0);
  if (days <= 0) return f;
  const stands = { ...f.stands };
  for (const p of PLANTS) stands[p.id] = { ...stands[p.id], credited: stands[p.id].credited + standRate(stands[p.id], day) * days };
  return { ...f, stands };
}

/* ---------------- before a sale: what it earns against what it costs the climate ---------------- */

export interface SaleQuote {
  id: PlantId;
  kind: 'crop' | 'fell';
  /** money it brings now */
  coins: number;
  /** kg CO₂ the stand holds, and the kg that goes back into the air */
  held: number;
  co2: number;
  /** credits cancelled, and the money they paid (at the climate level reached) */
  credits: number;
  creditCoins: number;
  /** kg CO₂ a day it stores now, and after */
  before: number;
  after: number;
  /** farm days until it is back to what it stores now */
  days: number;
  /** kg CO₂ it will not store while it grows back */
  missed: number;
  /** what else the land loses */
  losses: string[];
  /** can it be done now, and why not */
  ok: boolean;
  why?: string;
}

/** What a sale would do, before it is made. `credit`: kg CO₂ a credit; `rate`: money a credit pays. */
export function quoteSale(f0: Partial<ForestState> | undefined, id: PlantId, kind: 'crop' | 'fell', day: number, credit: number, rate: number): SaleQuote {
  const f = forestOf(f0);
  const p = plantOf(id);
  const st = f.stands[id];
  const before = standRate(st, day);
  if (kind === 'crop') {
    const ok = day >= st.cropAt && (p.kind !== 'tree' || isGrown(st, day));
    const after = p.kgDay * p.acres * grownOf(st, day) * p.crop.drop;
    return {
      id, kind, coins: p.crop.price, held: 0, co2: 0, credits: 0, creditCoins: 0, before, after,
      days: p.crop.drop < 1 ? p.crop.every : 0,
      missed: (before - after) * p.crop.every,
      losses: [],
      ok,
      why: ok ? undefined : p.kind === 'tree' && !isGrown(st, day) ? `Growing from seedlings: it fruits again on day ${grownOn(st)}` : `Grows back on day ${st.cropAt}`,
    };
  }
  if (!p.fell) return { id, kind, coins: 0, held: 0, co2: 0, credits: 0, creditCoins: 0, before, after: before, days: 0, missed: 0, losses: [], ok: false, why: p.noFell };
  // the carbon in the stand: what it took to grow it (its rate over its growing days), and what it has stored since
  const held = Math.round(p.kgDay * p.acres * p.grow + st.credited);
  const co2 = Math.round(held * (1 - p.fell.keeps) * (1 + (p.fell.extra ?? 0)));
  const credits = Math.round((co2 / credit) * 10) / 10;
  const after = p.kgDay * p.acres * FOREST.seedling;
  const ok = isGrown(st, day);
  return {
    id, kind, coins: p.fell.price, held, co2, credits, creditCoins: Math.round(credits * rate * 100) / 100, before, after,
    days: p.grow,
    // it grows back evenly from the seedling share, so it misses half the gap on average
    missed: Math.round(((before - after) * p.grow) / 2),
    losses: p.fell.losses,
    ok,
    why: ok ? undefined : `Still growing: fully grown on day ${grownOn(st)}`,
  };
}

/** The sale made: the forest after it (the log, the stand's crop timer or its replanting). */
export function sell(f0: Partial<ForestState> | undefined, q: SaleQuote, day: number): ForestState {
  const f = forestOf(f0);
  const st = f.stands[q.id];
  const p = plantOf(q.id);
  const next: Stand =
    q.kind === 'crop'
      ? { ...st, cropAt: day + p.crop.every, earned: st.earned + q.coins }
      : { ...st, planted: day, cropAt: day + p.grow, credited: 0, earned: st.earned + q.coins, felled: st.felled + 1 };
  const log: ForestLog = { day, id: q.id, kind: q.kind, coins: q.coins, co2: q.co2, credits: q.credits };
  return { ...f, stands: { ...f.stands, [q.id]: next }, log: [log, ...f.log].slice(0, FOREST.keep) };
}

/** The player looked at what felling would do and kept the stand standing. */
export const keepStanding = (f0: Partial<ForestState> | undefined, id: PlantId, day: number): ForestState => {
  const f = forestOf(f0);
  return { ...f, log: [{ day, id, kind: 'keep' as const, coins: 0, co2: 0, credits: 0 }, ...f.log].slice(0, FOREST.keep) };
};

/** Kept standing today already (points once a day a stand). */
export const keptToday = (f0: Partial<ForestState> | undefined, id: PlantId, day: number) => forestOf(f0).log.some(l => l.kind === 'keep' && l.id === id && l.day === day);

/* ---------------- the planting ground: one tree a day in the top half ---------------- */

/* The forest is cut in half. The lower half is the grown forest above (its stands of trees, bushes and grasses). The
   top half is a planting ground of empty holes: the player plants one young tree a day, a different native species in
   each hole, and learns how that tree is raised and planted. Every tree planted:
   - stores carbon from the day it goes in, more as it grows: the daily climate payment counts it (more CO₂ credits);
   - pays water credits at once: its roots and the mulch round it help the rain soak in instead of running off;
   - earns points.
   Planted trees are for conservation: they are never felled. Old saves keep their grown stands and get the empty
   holes. The carbon rates are the same published figures as the stands (SOURCES); the water credits are estimates. */

export type SaplingId =
  // East Africa (and some across the continent)
  | 'faidherbia' | 'prunus' | 'moringa' | 'melia' | 'cordia' | 'tamarind' | 'marula' | 'shea' | 'yellowwood' | 'meruoak' | 'mahogany' | 'waterberry'
  // the Horn of Africa and the Nile
  | 'hagenia' | 'juniper' | 'boswellia' | 'gumarabic'
  // West Africa
  | 'parkia' | 'iroko' | 'irvingia' | 'kola' | 'oilpalm' | 'treculia'
  // Southern Africa
  | 'msasa' | 'mopane' | 'kiaat' | 'mobola' | 'trichilia' | 'wildolive' | 'capechestnut'
  // North America
  | 'buroak' | 'walnut' | 'pecan' | 'persimmon' | 'pawpaw' | 'redbud' | 'elderberry' | 'redcedar' | 'baldcypress' | 'chestnut' | 'sugarmaple' | 'blackcherry';

export interface Sapling {
  id: SaplingId;
  name: string;
  latin: string;
  local: string;
  /** what it is, where it grows, why farmers plant it */
  what: string;
  /** how to raise and plant it, step by step: seed, nursery, planting, care */
  grow: string[];
  /** the one thing to remember about it */
  tip: string;
  /** why it needs planting: its conservation status, when it has one */
  conserve?: string;
  /** what it gives the farm */
  gives: string[];
  /** kg CO₂ an acre a day once grown (as the stands: the published figure), and how it was worked out */
  kgDay: number;
  source: keyof typeof SOURCES;
  how: string;
  /** water credits paid when it is planted (100 L each): the rain its roots and mulch help soak in this season (estimate) */
  water: number;
  /** farm days from planting to grown */
  days: number;
  /** its drawing (art.tsx) and its colour */
  look: 'round' | 'flat' | 'tall' | 'conifer' | 'broad' | 'palm';
  color: string;
  fruit?: string;
}

const FARM_TREE = { kgDay: fromCarbon(3.1), source: 'agroforestry' as const, how: '3.1 t carbon a hectare a year, the most common figure for trees on African farms' };
const FAST_TREE = { kgDay: fromBiomass(7.6), source: 'youngForest' as const, how: '7.6 t biomass a hectare a year: a fast tree grows like young African forest' };
const SLOW_TREE = { kgDay: fromCarbon(1.2), source: 'agroforestry' as const, how: '1.2 t carbon a hectare a year, the low end for farm trees: it grows slowly on dry land' };

export const SAPLINGS: Sapling[] = [
  {
    id: 'faidherbia', name: 'Apple-ring acacia', latin: 'Faidherbia albida', local: 'Msangu, winter thorn', look: 'flat', color: '#7aa85a',
    what: 'A thorn tree of Africa’s river valleys and farmland, from the Sahel to Zambia. It drops its leaves when the rains come and grows them in the dry season, so crops under it get the sun and then its fallen leaves as fertilizer.',
    grow: ['Pour hot water over the seeds and soak them overnight, so the hard coat lets water in', 'Sow in deep sleeves: the taproot grows fast and long before the shoot', 'Plant at the start of the rains, with the soil ball whole: never break the taproot', 'Keep goats off with a thorn fence for the first two years'],
    tip: 'Maize and millet grow better under it than in the open: it fixes nitrogen and feeds the soil with its leaves.',
    gives: ['Fixes nitrogen for the crops under it', 'Pods are dry-season fodder', 'Shade for animals in the dry season'],
    ...FARM_TREE, water: 3, days: 14,
  },
  {
    id: 'prunus', name: 'African cherry', latin: 'Prunus africana', local: 'Mueri, mwiritsa, red stinkwood', look: 'round', color: '#3f7f47', fruit: '#7a2a3a',
    what: 'A tall tree of Africa’s highland forests, from Cameroon to Kenya and Madagascar. Its bark makes a medicine for men’s prostate, and so much was stripped from wild trees that it is now protected.',
    grow: ['Sow fresh seed straight from the ripe red fruit: it does not keep', 'Raise it in a shaded nursery and keep the pots damp', 'Plant out at about 30 cm tall in cool, wet highland soil', 'Harvest bark only from grown trees, from two opposite quarters of the trunk, so the tree lives'],
    tip: 'Planting it on farms takes the pressure off the last wild trees, and its bark can be sold.',
    conserve: 'Listed by CITES since 1995 because of bark stripping; Vulnerable on the IUCN Red List',
    gives: ['Medicinal bark to sell, from grown trees', 'Timber', 'Cool shade and a windbreak in the highlands'],
    ...FARM_TREE, water: 4, days: 16,
  },
  {
    id: 'moringa', name: 'African moringa', latin: 'Moringa stenopetala', local: 'Haleko, cabbage tree', look: 'broad', color: '#7cbf5a',
    what: 'A fast tree of the dry lands of southern Ethiopia and northern Kenya, where families cook its big leaves like cabbage. Its leaves are rich in protein, calcium and vitamins.',
    grow: ['Sow the seeds straight into the ground or a pot, 2 cm deep: they sprout in about a week', 'Or plant a cut branch as thick as an arm: it roots by itself', 'Plant in full sun in well-drained soil: it rots in wet ground', 'Pinch the tip when it is a metre tall, so it grows bushy and easy to pick'],
    tip: 'Leaves can be picked within a year, and its crushed seeds make muddy water clear.',
    gives: ['Leaves to eat and sell all year', 'Seeds that clean drinking water', 'Grows through drought'],
    ...FAST_TREE, water: 2, days: 8,
  },
  {
    id: 'melia', name: 'Mukau', latin: 'Melia volkensii', local: 'Mukau, mukaukau', look: 'round', color: '#5c9a43',
    what: 'A dryland timber tree of eastern Kenya, Somalia and Ethiopia. It gives termite-proof timber in 8 to 12 years on land too dry for most trees, so farmers there call it their dryland mahogany.',
    grow: ['Crack the hard nut carefully with a knife and take out the seeds: whole nuts hardly sprout', 'Raise them in the nursery for 3 months', 'Plant in a small basin (a zai pit) that catches the runoff from the rain', 'Prune the side branches so it grows one straight trunk'],
    tip: 'On dry land, dig the hole wide and catch rain in a basin round the tree: water is what it waits for.',
    gives: ['Timber termites leave alone', 'Leaves and fruit for goats', 'Its leaves drop early: crops beside it get the rain'],
    ...FAST_TREE, water: 3, days: 10,
  },
  {
    id: 'cordia', name: 'Large-leaved cordia', latin: 'Cordia africana', local: 'Muringa, mukumari, wanza', look: 'broad', color: '#4f9450', fruit: '#f0efe0',
    what: 'A fast, broad tree of East Africa’s farmland, covered in white flowers. Farmers keep it among coffee and bananas for shade, and its light wood makes doors, beehives and drums.',
    grow: ['Sow the seeds fresh, or dig up the young seedlings that come up under a grown tree', 'Plant it where it has room: its crown spreads wide', 'Mulch round it and water it through its first dry season', 'Cut off low branches as it grows, for a clean trunk'],
    tip: 'Its white flowers feed bees for weeks: hang a hive near it for honey.',
    gives: ['Flowers for bees', 'Shade for coffee and bananas', 'Light timber for furniture and hives'],
    ...FAST_TREE, water: 3, days: 10,
  },
  {
    id: 'tamarind', name: 'Tamarind', latin: 'Tamarindus indica', local: 'Mkwaju, dabino', look: 'round', color: '#3f7f47', fruit: '#8b5a2b',
    what: 'A tough, long-lived tree native to Africa’s dry savannas. Its brown pods hold a sour pulp for juice, sauces and sweets, sold in every market from Dakar to Mombasa.',
    grow: ['Soak the seeds in warm water for a day before sowing', 'Raise it in the nursery for 3 to 4 months', 'Plant in full sun: it takes heat, wind and poor soil', 'Water it in its first dry season, then leave it: it lives for over 100 years'],
    tip: 'It is slow: plant it for your children. A grown tree gives pods every year for generations.',
    gives: ['Pods to sell for juice and cooking', 'Dense shade', 'Hard wood for tools'],
    ...SLOW_TREE, water: 2, days: 18,
  },
  {
    id: 'marula', name: 'Marula', latin: 'Sclerocarya birrea', local: 'Mng’ongo, mgongo', look: 'round', color: '#5c9a43', fruit: '#e6c34a',
    what: 'A savanna tree from Ethiopia to South Africa with yellow plum-like fruit, rich in vitamin C. The fruit makes juice and jam, and the nuts inside give a prized oil.',
    grow: ['Soak the stones in water for two days, then sow them in the nursery', 'Or plant a thick cut branch at the start of the rains', 'Plant both male and female trees: only females fruit', 'Protect it from goats and fire while it is young'],
    tip: 'Women across southern Africa earn from its nut oil: one tree can give hundreds of kilos of fruit a year.',
    gives: ['Fruit for juice and jam', 'Nut oil for cooking and skin care', 'Bees and birds love it'],
    ...SLOW_TREE, water: 2, days: 16,
  },
  {
    id: 'shea', name: 'Shea tree', latin: 'Vitellaria paradoxa', local: 'Karité, kade', look: 'round', color: '#3f7f47', fruit: '#9ab84a',
    what: 'The tree of West Africa’s savanna belt, from Senegal to Uganda, whose nuts make shea butter. Women collect and press the nuts, and for millions of families it is the main cash income.',
    grow: ['Sow the nut fresh: it loses its life within weeks', 'Raise it in a deep pot for its long taproot', 'Plant it among crops and leave it: farmers keep shea trees when they clear a field', 'Keep fire away: young trees are easily burnt'],
    tip: 'It takes 15 to 20 years to fruit, so the trees standing today are a farm’s savings: never cut them.',
    conserve: 'Vulnerable on the IUCN Red List: old trees are cut for charcoal faster than new ones grow',
    gives: ['Nuts for shea butter', 'Sweet fruit pulp to eat', 'Income for women'],
    ...SLOW_TREE, water: 2, days: 18,
  },
  {
    id: 'yellowwood', name: 'East African yellowwood', latin: 'Afrocarpus falcatus (Podocarpus)', local: 'Musengera, zigba', look: 'conifer', color: '#3f6f47',
    what: 'A tall, native conifer of the highland forests from Ethiopia to South Africa, with fine yellow timber. Most of the big trees were logged long ago.',
    grow: ['Sow the fresh seed in shade: it sprouts slowly, in 1 to 3 months', 'Keep it in the nursery under shade for a year', 'Plant it in cool, deep highland soil, with other trees round it', 'Weed round it: it grows slowly at first'],
    tip: 'A native choice in place of cypress and pine: birds and insects of the highland forest live in it.',
    conserve: 'Logged out of many forests: planting it brings the highland forest back',
    gives: ['Fine timber, in time', 'Home for forest birds', 'Holds steep highland soil'],
    ...FARM_TREE, water: 4, days: 18,
  },
  {
    id: 'meruoak', name: 'Meru oak', latin: 'Vitex keniensis', local: 'Muuru', look: 'round', color: '#4f9450',
    what: 'A timber tree found only in Kenya, round Mount Kenya and the Nyambene hills. Its wood was so wanted for furniture that few big trees are left in the wild.',
    grow: ['Remove the fruit flesh and sow the stones in the nursery', 'Shade the seedlings for their first months', 'Plant it in deep, rich soil on the farm’s boundary', 'Prune it for a straight trunk: it is planted for timber'],
    tip: 'A tree found in one place only needs farmers: every one planted keeps the species alive.',
    conserve: 'Vulnerable on the IUCN Red List, and found nowhere else in the world',
    gives: ['Fine furniture timber', 'Fruit for birds', 'A boundary tree with little shade on crops'],
    ...FARM_TREE, water: 3, days: 16,
  },
  {
    id: 'mahogany', name: 'African mahogany', latin: 'Khaya senegalensis', local: 'Dry-zone mahogany, mbaya', look: 'broad', color: '#3f7f47',
    what: 'A big shade and timber tree of the savannas from Senegal to Uganda. Its red-brown wood is among Africa’s most valuable, and wild trees have been cut far faster than they regrow.',
    grow: ['Sow the winged seeds fresh, flat in the soil, in the nursery', 'Plant out at the start of the rains', 'Mix it with other trees: alone in rows, the shoot borer moth attacks it', 'Water it in its first two dry seasons'],
    tip: 'Mixed planting keeps pests down: a tree among other kinds is harder for its pests to find.',
    conserve: 'Vulnerable on the IUCN Red List from overlogging',
    gives: ['Valuable timber, in time', 'Wide shade', 'A bark used as medicine'],
    ...FARM_TREE, water: 4, days: 18,
  },
  {
    id: 'waterberry', name: 'Waterberry', latin: 'Syzygium guineense', local: 'Mukoe, mzambarau mwitu', look: 'round', color: '#3f7f47', fruit: '#4a2a5a',
    what: 'A tree of riverbanks and wet valleys across tropical Africa, with sweet purple berries. Its roots hold stream banks together and keep the water clean.',
    grow: ['Sow the seeds as soon as the berries are ripe: they dry out and die', 'Plant along a stream, a spring or the pond, where the soil stays damp', 'Plant a row of them along the bank, 3 to 4 m apart', 'Keep cattle from trampling the bank round them'],
    tip: 'Trees along water stop the banks washing away and keep the water clear for people and animals.',
    gives: ['Sweet berries to eat and sell', 'Holds riverbanks and protects springs', 'Bee forage'],
    ...FARM_TREE, water: 5, days: 14,
  },
];

/* The other regions' native trees (src/region: each country is offered its own region's 12; East Africa's are above).
   African trees use the same published farm-tree figures; North America's use the temperate agroforestry ones. */

const ALLEY_TREE = { kgDay: fromCarbon(3.4), source: 'temperate' as const, how: '3.4 t carbon a hectare a year: trees planted in rows between crops (alley cropping) in North America' };
const WINDBREAK = { kgDay: fromCarbon(6.4), source: 'temperate' as const, how: '6.4 t carbon a hectare a year: a windbreak row of trees in North America' };
const STREAM_TREE = { kgDay: fromCarbon(2.6), source: 'temperate' as const, how: '2.6 t carbon a hectare a year: trees along a stream (a riparian buffer) in North America' };

SAPLINGS.push(
  /* ---- the Horn of Africa and the Nile ---- */
  {
    id: 'hagenia', name: 'Hagenia', latin: 'Hagenia abyssinica', local: 'Kosso, koso', look: 'broad', color: '#4f9450', fruit: '#c9566a',
    what: 'A tree of the high mountain forests of Ethiopia and East Africa, with great hanging bunches of pink-red flowers. Its dried flowers were the old Ethiopian medicine against tapeworm, and it has grown scarce in many forests.',
    grow: ['Collect the seed from the dry flower heads and sow it on the surface: it is tiny', 'Keep the seedlings in shade and damp for their first months', 'Plant out on cool, wet highland ground, above about 2,400 m', 'Protect it from cattle and fire while it is young'],
    tip: 'A tree of the cold highlands: plant it high up, where few other native trees grow fast.',
    gives: ['Medicine from its flowers', 'Timber for furniture', 'Holds the soil on steep highland slopes'],
    ...FARM_TREE, water: 4, days: 16,
  },
  {
    id: 'juniper', name: 'African pencil cedar', latin: 'Juniperus procera', local: 'Tid, cedar', look: 'conifer', color: '#3f6f47',
    what: 'The tallest juniper in the world, from the Ethiopian highlands to Kenya. Its scented, rot-proof wood made church roofs, poles and pencils, and most of the big trees were logged.',
    grow: ['Soak the seeds for a day; they sprout slowly, so sow plenty', 'Raise them in a nursery for a year, in pots', 'Plant on well-drained highland soil, in full sun', 'Weed round it for the first years'],
    tip: 'Its wood does not rot or let termites in: poles from it last for generations.',
    gives: ['Rot-proof poles and timber, in time', 'A windbreak for highland farms', 'Home for highland birds'],
    ...SLOW_TREE, water: 3, days: 18,
  },
  {
    id: 'boswellia', name: 'Frankincense tree', latin: 'Boswellia papyrifera', local: 'Etan, mukher', look: 'round', color: '#7aa85a',
    what: 'A tree of the dry hills of Ethiopia, Eritrea and Sudan. Tapping its bark gives frankincense, the scented resin burnt in churches and homes, and an income for thousands of families.',
    grow: ['Plant thick cut branches at the start of the rains: they root better than seed', 'Or sow fresh seed in the nursery', 'Plant on rocky, well-drained slopes in full sun', 'Keep cattle and fire off it: they kill the young trees'],
    tip: 'Rest a tree from tapping every few years, or it weakens and stops making seed.',
    conserve: 'Wild stands are shrinking and few young trees survive: studies warn half the trees could be gone within decades',
    gives: ['Frankincense resin to sell', 'Bee forage in the dry season', 'Grows on rocky land nothing else uses'],
    ...SLOW_TREE, water: 2, days: 18,
  },
  {
    id: 'gumarabic', name: 'Gum arabic tree', latin: 'Senegalia senegal (Acacia senegal)', local: 'Hashab, kitolondo', look: 'flat', color: '#7aa85a',
    what: 'A small thorn tree of the Sahel, from Senegal to Sudan and Kenya. Cutting its bark gives gum arabic, used in food and medicine worldwide; Sudan grows most of the world’s supply.',
    grow: ['Pour hot water over the seeds and soak them overnight', 'Sow them in deep sleeves: the taproot runs fast', 'Plant on sandy soil at the start of the rains', 'Tap for gum from about the fifth year, in the dry season'],
    tip: 'It fixes nitrogen: millet and sorghum grow better on land rested under it.',
    gives: ['Gum arabic to sell', 'Fixes nitrogen for the next crops', 'Holds sand against the wind'],
    ...SLOW_TREE, water: 2, days: 14,
  },
  /* ---- West Africa ---- */
  {
    id: 'parkia', name: 'African locust bean', latin: 'Parkia biglobosa', local: 'Néré, iru, dawadawa', look: 'broad', color: '#4f9450', fruit: '#d4442a',
    what: 'A big spreading tree of West Africa’s savanna, kept standing in farmers’ fields. Its seeds are fermented into iru or dawadawa, the strong seasoning in soups across the region.',
    grow: ['Pour hot water over the seeds and leave them overnight', 'Raise them in the nursery for 3 to 4 months', 'Plant at the start of the rains, in full sun', 'Keep it when you clear a field: crops grow under its light shade'],
    tip: 'One grown tree gives pods every year for decades: its seeds and yellow pulp are a dry-season income.',
    gives: ['Seeds for iru and dawadawa', 'Sweet yellow pulp to eat', 'Flowers for bees'],
    ...FARM_TREE, water: 3, days: 16,
  },
  {
    id: 'iroko', name: 'Iroko', latin: 'Milicia excelsa', local: 'Odum, uloko', look: 'tall', color: '#3f7f47',
    what: 'A giant timber tree of West and Central Africa’s forests. Its golden-brown wood is so strong and long-lasting that it was cut far faster than it regrows.',
    grow: ['Sow the tiny seeds from the ripe fruit on the surface of a seed tray', 'Keep them shaded and damp: they sprout in a few weeks', 'Plant out in a gap in the trees or on the farm’s boundary', 'Prune it for one straight trunk'],
    tip: 'Plant it with other trees: alone in the open, a gall insect attacks young iroko.',
    conserve: 'Listed as Near Threatened on the IUCN Red List from overlogging',
    gives: ['Valuable timber, in time', 'A tree sacred to many communities', 'Shade and a home for birds'],
    ...FAST_TREE, water: 4, days: 16,
  },
  {
    id: 'irvingia', name: 'Bush mango', latin: 'Irvingia gabonensis', local: 'Ogbono, apon', look: 'round', color: '#3f7f47', fruit: '#e6c34a',
    what: 'A forest fruit tree of Nigeria and Central Africa. Its sweet fruit is eaten fresh, and the kernels inside are ground for ogbono soup, sold in every market.',
    grow: ['Sow the fresh nut from a ripe fruit: it does not keep', 'Or graft a shoot from a good tree, so it fruits in a few years', 'Plant it in deep soil, among other trees or on the farm', 'Mulch it and water it through its first dry season'],
    tip: 'Grafted trees fruit in 4 to 5 years, wild seedlings in 10 or more: ask a nursery for grafts.',
    gives: ['Kernels for ogbono to sell', 'Sweet fruit', 'Shade for cocoa and crops'],
    ...FARM_TREE, water: 3, days: 14,
  },
  {
    id: 'kola', name: 'Kola nut', latin: 'Cola nitida', local: 'Goro, bese', look: 'round', color: '#3f7f47', fruit: '#c9566a',
    what: 'A tree of West Africa’s forest belt whose bitter nuts are chewed, shared at weddings and greetings, and traded across the Sahel.',
    grow: ['Sow the fresh nut, peeled, in damp shade', 'Raise it in the nursery for 6 to 9 months', 'Plant it in deep, damp forest soil, with shade at first', 'Keep weeds back round it for the first years'],
    tip: 'A kola tree fruits for about 50 years: it is planted for the family’s future.',
    gives: ['Nuts to sell and share', 'Shade for cocoa and coffee', 'A long-lived farm tree'],
    ...FARM_TREE, water: 3, days: 16,
  },
  {
    id: 'oilpalm', name: 'Oil palm', latin: 'Elaeis guineensis', local: 'Ope, abe', look: 'palm', color: '#4f9450', fruit: '#d4442a',
    what: 'The palm of West Africa’s forests and farms. Its red fruit gives palm oil for cooking, its kernels palm kernel oil, and its sap palm wine.',
    grow: ['Buy sprouted seed from a research station, or let the nuts sprout in warm, damp sawdust', 'Raise the seedlings in big bags for about a year', 'Plant them 9 m apart at the start of the rains', 'Cut the old fronds and keep a clean ring round the trunk for harvesting'],
    tip: 'Plant it on farmland, not in place of forest: forests cleared for palms lose far more carbon than the palms store.',
    gives: ['Red palm oil to cook and sell', 'Palm wine and fronds for roofing', 'Fruit every year for 25 years'],
    ...FARM_TREE, water: 3, days: 14,
  },
  {
    id: 'treculia', name: 'African breadfruit', latin: 'Treculia africana', local: 'Ukwa, afon', look: 'broad', color: '#3f7f47', fruit: '#9ab84a',
    what: 'A forest tree of southern Nigeria and Central Africa with huge round fruit. The seeds inside are cooked into ukwa, a much-loved dish.',
    grow: ['Wash the seeds out of a ripe fruit and sow them at once', 'Raise them in the nursery for a few months', 'Plant in deep, damp soil, with room: its crown is wide', 'Weed and mulch round it for the first years'],
    tip: 'Its fruit can weigh as much as a child: never plant it over a path or a house.',
    gives: ['Seeds for ukwa to eat and sell', 'Shade', 'Timber, in time'],
    ...FARM_TREE, water: 3, days: 16,
  },
  /* ---- Southern Africa ---- */
  {
    id: 'msasa', name: 'Msasa', latin: 'Brachystegia spiciformis', local: 'Msasa, muputu', look: 'flat', color: '#6aac5c',
    what: 'The tree of the miombo woodland that covers Zambia, Malawi and Zimbabwe. Its new leaves come out red and copper before the rains, and the woodland feeds bees, caterpillars and families.',
    grow: ['Sow the flat seeds fresh from the pods, straight where it will grow or in deep pots', 'Plant at the start of the rains: the taproot hates being moved', 'Keep late dry-season fires off it for its first years', 'Let it grow among the other miombo trees'],
    tip: 'Miombo grows back from old stumps and roots: protect the shoots from fire and the woodland returns.',
    gives: ['Flowers for some of Africa’s best honey', 'Edible caterpillars on its leaves', 'Fibre from its bark for rope'],
    ...SLOW_TREE, water: 2, days: 16,
  },
  {
    id: 'mopane', name: 'Mopane', latin: 'Colophospermum mopane', local: 'Mopane, mupani', look: 'round', color: '#7aa85a',
    what: 'A tree of the hot, dry valleys of southern Africa with leaves shaped like butterflies. Mopane worms feed on its leaves and are dried and sold across the region.',
    grow: ['Sow the seed fresh, flat and shallow', 'Water lightly: it rots in wet soil', 'Plant on hot, low ground, where it grows naturally', 'Keep goats off it while it is young'],
    tip: 'Pick only some of the mopane worms from a tree: the ones left lay the eggs for next year.',
    gives: ['Mopane worms to eat and sell', 'Leaves for cattle in the dry season', 'Hard, termite-proof poles'],
    ...SLOW_TREE, water: 2, days: 16,
  },
  {
    id: 'kiaat', name: 'Kiaat', latin: 'Pterocarpus angolensis', local: 'Mukwa, mlombwa, bloodwood', look: 'broad', color: '#4f9450', fruit: '#b8955a',
    what: 'A timber tree of the southern African woodlands whose cut bark bleeds red sap. Its wood is among the finest in the region, and wild trees have been cut far faster than they regrow.',
    grow: ['Soak the round, bristly pods in water for a day and plant them whole', 'Sow in deep pots: the root grows first and long', 'Plant out at the start of the rains', 'Keep fire away: young trees die back each dry season until the root is strong'],
    tip: 'It dies back to the ground for a few years while its root grows, then shoots up: do not give up on it.',
    conserve: 'Overharvested across its range: big trees are now rare outside protected forests',
    gives: ['Fine timber for furniture, in time', 'A red sap used as medicine and dye', 'Flowers for bees'],
    ...SLOW_TREE, water: 2, days: 18,
  },
  {
    id: 'mobola', name: 'Mobola plum', latin: 'Parinari curatellifolia', local: 'Muula, mupundu, muhacha', look: 'round', color: '#3f7f47', fruit: '#e6c34a',
    what: 'A tough evergreen tree of the southern African woodlands. Its sweet yellow plums are picked in the dry season and sold by the roadside.',
    grow: ['Sow the stones from ripe fruit: they sprout slowly', 'Raise them in deep pots', 'Plant at the start of the rains, in full sun', 'Protect it from fire for its first years'],
    tip: 'Farmers leave it standing when they clear a field: its fruit comes in the hungry months.',
    gives: ['Sweet plums to eat and sell', 'Evergreen shade', 'Stands up to fire once grown'],
    ...SLOW_TREE, water: 2, days: 16,
  },
  {
    id: 'trichilia', name: 'Natal mahogany', latin: 'Trichilia emetica', local: 'Umkhuhlu, msikidzi', look: 'broad', color: '#3f6f47', fruit: '#d4442a',
    what: 'A big, dark evergreen tree of southern Africa’s riverbanks. Its seeds, red and black, give an oil for soap and skin care, and its deep shade is the village meeting place.',
    grow: ['Sow the fresh seeds as soon as the capsules split: they do not keep', 'Raise them in the nursery for a few months', 'Plant it by a stream or a pond, where the soil stays damp', 'Water it through its first dry season'],
    tip: 'A dense evergreen crown: plant it where you want cool shade all year.',
    gives: ['Seed oil for soap', 'Deep shade all year', 'Holds riverbanks'],
    ...FARM_TREE, water: 5, days: 14,
  },
  {
    id: 'wildolive', name: 'Wild olive', latin: 'Olea europaea subsp. cuspidata', local: 'Umnquma, olienhout', look: 'round', color: '#5c7f47',
    what: 'Africa’s own olive, from South Africa to Ethiopia. It takes drought and frost, and its hard wood makes tool handles and carvings.',
    grow: ['Remove the fruit flesh and sow the stones in the nursery', 'Be patient: they can take months to sprout', 'Plant it in full sun: it takes poor, dry soil', 'Water it through its first summer'],
    tip: 'A tough hedge and windbreak tree: plant a row of them round the yard.',
    gives: ['Hard wood for handles', 'A windbreak that takes frost and drought', 'Fruit for birds'],
    ...SLOW_TREE, water: 2, days: 16,
  },
  {
    id: 'capechestnut', name: 'Cape chestnut', latin: 'Calodendrum capense', local: 'Wildekastaiing, umbhaba', look: 'round', color: '#4f9450', fruit: '#e58ab0',
    what: 'A tree of southern and East Africa’s forests that turns pink with flowers in early summer. Its seeds give an oil used in soap and skin care.',
    grow: ['Sow the seeds fresh from the knobbly capsules', 'Raise them in the nursery for a year', 'Plant it in deep, rich soil, with water in the first dry season', 'It is slow at first, then grows steadily'],
    tip: 'Its flowers feed butterflies and bees: a good tree beside a vegetable garden.',
    gives: ['Seed oil for soap', 'Flowers for bees and butterflies', 'Shade and beauty round the house'],
    ...FARM_TREE, water: 3, days: 16,
  },
  /* ---- North America ---- */
  {
    id: 'buroak', name: 'Bur oak', latin: 'Quercus macrocarpa', local: 'Mossycup oak', look: 'round', color: '#4f9450', fruit: '#8b5a2b',
    what: 'The great oak of the prairie edge, from Texas to Manitoba. Its thick bark lets it live through grass fires, and its deep roots through drought.',
    grow: ['Gather acorns in autumn and sow them at once, or keep them cold and damp over winter', 'Plant in a deep pot or straight in the ground: the taproot comes first', 'Plant in full sun', 'Guard it from deer and mice with a tree tube'],
    tip: 'Oaks feed more kinds of caterpillar than any other tree: they feed the birds that eat crop pests.',
    gives: ['Acorns for wildlife', 'Shade for livestock', 'A home for hundreds of insects and birds'],
    ...ALLEY_TREE, water: 3, days: 18,
  },
  {
    id: 'walnut', name: 'Black walnut', latin: 'Juglans nigra', local: 'American walnut', look: 'broad', color: '#4f9450', fruit: '#6f8a3a',
    what: 'A native nut and timber tree of the eastern United States. Its nuts are rich and its dark wood is among the most valuable in North America.',
    grow: ['Plant the nuts in their husks in autumn, 5 cm deep: winter cold wakes them', 'Protect them from squirrels with a wire cage', 'Plant it in deep, rich, well-drained soil', 'Prune it for a straight trunk if you want timber'],
    tip: 'Its roots give off juglone, which stunts tomatoes and potatoes: keep it away from the vegetable beds.',
    gives: ['Nuts to sell', 'Valuable timber, in time', 'Grows well in rows between crops'],
    ...ALLEY_TREE, water: 3, days: 16,
  },
  {
    id: 'pecan', name: 'Pecan', latin: 'Carya illinoinensis', local: 'Pecan', look: 'tall', color: '#4f9450', fruit: '#8b5a2b',
    what: 'A tall hickory native to the Mississippi valley and Texas. Its nuts are one of the few big crops native to North America.',
    grow: ['Keep the nuts cold and damp over winter, then plant them in spring', 'Or buy a grafted tree: it nuts years sooner', 'Plant in deep soil by water, with lots of room', 'Water it well in dry summers'],
    tip: 'Plant two kinds: pecans pollinate each other better than themselves.',
    gives: ['Nuts to sell', 'Tall shade', 'Grows well in rows between crops and pasture'],
    ...ALLEY_TREE, water: 3, days: 16,
  },
  {
    id: 'persimmon', name: 'American persimmon', latin: 'Diospyros virginiana', local: 'Possumwood', look: 'round', color: '#5c9a43', fruit: '#e08a2a',
    what: 'A small native fruit tree of the eastern United States. Its orange fruit is bitter until soft-ripe, then sweet as honey.',
    grow: ['Keep the seeds cold and damp over winter, then sow them in spring', 'Sow in deep pots: it has a long taproot', 'Plant in full sun: it takes poor, dry soil', 'Plant a few: you need male and female trees for fruit'],
    tip: 'Wait for the fruit to go soft, even after the first frost: unripe, it puckers your mouth.',
    gives: ['Sweet fruit in autumn', 'Food for wildlife', 'Hard wood once used for golf clubs'],
    ...ALLEY_TREE, water: 2, days: 14,
  },
  {
    id: 'pawpaw', name: 'Pawpaw', latin: 'Asimina triloba', local: 'Hoosier banana', look: 'broad', color: '#5c9a43', fruit: '#9ab84a',
    what: 'The biggest fruit native to North America, from an understory tree of eastern woods. The fruit tastes of banana and mango.',
    grow: ['Never let the seeds dry out: keep them cold and damp over winter', 'Shade the seedlings for their first two years', 'Plant two or more for fruit', 'Plant under taller trees or with shade at first'],
    tip: 'It is the only food of the zebra swallowtail butterfly’s caterpillars.',
    gives: ['Tropical-tasting fruit', 'Butterflies', 'Grows in shade under bigger trees'],
    ...ALLEY_TREE, water: 3, days: 12,
  },
  {
    id: 'redbud', name: 'Eastern redbud', latin: 'Cercis canadensis', local: 'Judas tree', look: 'round', color: '#5c9a43', fruit: '#c95a9a',
    what: 'A small native tree of the eastern United States that flowers bright pink on bare branches in early spring.',
    grow: ['Pour hot water over the seeds, then keep them cold and damp for a few weeks', 'Sow them in spring', 'Plant at the edge of a field or a wood, in sun or light shade', 'Water it through its first summer'],
    tip: 'Its early flowers are one of the first foods for bees after winter.',
    gives: ['Early flowers for bees', 'Edible flowers', 'A small tree for a field edge'],
    ...ALLEY_TREE, water: 2, days: 10,
  },
  {
    id: 'elderberry', name: 'American elderberry', latin: 'Sambucus canadensis', local: 'Elder', look: 'broad', color: '#6aac5c', fruit: '#4a2a5a',
    what: 'A fast native shrub-tree of stream banks and field edges. Its flowers and dark berries make syrup, jam and medicine.',
    grow: ['Plant cut stems in late winter: they root easily', 'Plant along a stream, a ditch or the pond', 'Give it full sun for the most berries', 'Cut out the oldest stems every few years'],
    tip: 'Cook the berries before eating them: raw berries, leaves and stems can make you sick.',
    gives: ['Berries and flowers to sell', 'Holds stream banks', 'Food for birds'],
    ...STREAM_TREE, water: 5, days: 8,
  },
  {
    id: 'redcedar', name: 'Eastern red cedar', latin: 'Juniperus virginiana', local: 'Red juniper', look: 'conifer', color: '#3f6f47',
    what: 'A tough native evergreen planted in long rows as a windbreak across the Great Plains since the Dust Bowl.',
    grow: ['Buy bare-root seedlings from a state nursery, or sow seed kept cold over winter', 'Plant them in a row across the wind, about 3 m apart', 'Plant in spring, in full sun', 'Keep the grass down round them for the first years'],
    tip: 'Keep it away from apple trees: it carries cedar-apple rust.',
    gives: ['A windbreak that cuts soil blowing away', 'Winter shelter for livestock', 'Rot-proof fence posts'],
    ...WINDBREAK, water: 4, days: 14,
  },
  {
    id: 'baldcypress', name: 'Bald cypress', latin: 'Taxodium distichum', local: 'Swamp cypress', look: 'conifer', color: '#6a8a47',
    what: 'A conifer of the southern swamps that drops its needles in autumn. It grows with its feet in the water and lives for centuries.',
    grow: ['Sow the seed in wet soil, or buy a seedling', 'Plant it at the edge of the pond or a wet field', 'Plant in full sun', 'Water it well until it is settled'],
    tip: 'It is the tree for ground that floods: it holds the banks where others drown.',
    gives: ['Holds pond and stream banks', 'Rot-proof timber, in time', 'Shelter for fish and water birds'],
    ...STREAM_TREE, water: 5, days: 16,
  },
  {
    id: 'chestnut', name: 'American chestnut', latin: 'Castanea dentata', local: 'Chestnut', look: 'broad', color: '#4f9450', fruit: '#b8955a',
    what: 'Once one in four trees in the eastern woods, it was wiped out as a forest tree by the chestnut blight in the 1900s. Growers are breeding blight-resistant trees to bring it back.',
    grow: ['Keep the nuts cold and damp over winter, then sow them in spring', 'Guard them from mice and squirrels', 'Plant on well-drained, slightly acid soil, in full sun', 'Use seed from a blight-resistance programme'],
    tip: 'Planting resistant chestnuts helps bring a lost forest tree back.',
    conserve: 'Killed across its range by the chestnut blight: only shoots from old roots and a few planted trees remain',
    gives: ['Sweet nuts', 'Fast, rot-resistant timber', 'Food for wildlife'],
    ...ALLEY_TREE, water: 3, days: 14,
  },
  {
    id: 'sugarmaple', name: 'Sugar maple', latin: 'Acer saccharum', local: 'Rock maple', look: 'round', color: '#4f9450', fruit: '#d4642a',
    what: 'The tree of the northern woods whose spring sap is boiled into maple syrup. Its leaves turn orange and red in autumn.',
    grow: ['Sow the winged seeds in autumn or keep them cold over winter', 'Plant it in deep, rich, damp soil', 'Give it shade when young: it grows up under other trees', 'Tap it for sap only once its trunk is about 25 cm across'],
    tip: 'About 40 litres of sap boil down to one litre of syrup.',
    gives: ['Sap for maple syrup', 'Hard timber', 'Shade and autumn colour'],
    ...ALLEY_TREE, water: 3, days: 18,
  },
  {
    id: 'blackcherry', name: 'Black cherry', latin: 'Prunus serotina', local: 'Wild cherry', look: 'tall', color: '#3f7f47', fruit: '#4a2a3a',
    what: 'A fast native tree of the eastern woods with small dark cherries for birds and jam, and fine reddish timber.',
    grow: ['Keep the stones cold and damp over winter, then sow them in spring', 'Plant in full sun', 'Plant on a fence line or field edge', 'Prune it for a straight trunk'],
    tip: 'Keep cattle and horses away from its wilted leaves: they are poisonous to them.',
    gives: ['Cherries for birds and jam', 'Fine timber, in time', 'Flowers for bees'],
    ...ALLEY_TREE, water: 3, days: 14,
  },
);

export const saplingOf = (id: SaplingId) => SAPLINGS.find(t => t.id === id)!;
/** The 12 native trees offered for the planting holes where the player farms (src/region). Trees planted before a
    change of country stay in their holes (saplingOf finds every tree). */
export const saplingsHere = () => place().saplings.map(saplingOf);

export const PLANTING = {
  /** holes in the top half of the forest (three rows of four on the farm) */
  holes: 12,
  /** acres each planted tree and the ground round it stands on */
  acres: 0.25,
  /** points for each tree planted */
  points: 25,
  /** a new tree starts at this share of its grown rate */
  seedling: 0.15,
};

export interface Planting {
  id: SaplingId;
  /** the farm day it was planted */
  day: number;
}

/** How grown a planted tree is, 0.15 to 1. */
export function plantingGrown(pl: Planting, day: number) {
  const t = saplingOf(pl.id);
  return Math.min(1, PLANTING.seedling + ((1 - PLANTING.seedling) * Math.max(0, day - pl.day)) / t.days);
}
/** kg CO₂ a planted tree stores a day now. */
export const plantingRate = (pl: Planting, day: number) => saplingOf(pl.id).kgDay * PLANTING.acres * plantingGrown(pl, day);
/** kg CO₂ the planted trees store a day now. */
export const plantedRate = (f: ForestState, day: number) => f.holes.reduce((n, h) => n + (h ? plantingRate(h, day) : 0), 0);
/** kg CO₂ a tree will store a day once grown. */
export const grownRate = (id: SaplingId) => saplingOf(id).kgDay * PLANTING.acres;

export const plantedCount = (f0: Partial<ForestState> | undefined) => forestOf(f0).holes.filter(Boolean).length;
/** The farm day a tree was last planted, or null. */
export const lastPlanted = (f0: Partial<ForestState> | undefined) => forestOf(f0).holes.reduce<number | null>((n, h) => (h && (n === null || h.day > n) ? h.day : n), null);

/** Can this tree be planted today: a hole free, none planted yet today, and a species not planted yet. */
export function canPlant(f0: Partial<ForestState> | undefined, id: SaplingId, day: number): { ok: true; hole: number } | { ok: false; why: string } {
  const f = forestOf(f0);
  if (f.holes.some(h => h?.id === id)) return { ok: false, why: `Already planted: each hole gets a different tree` };
  const hole = f.holes.findIndex(h => !h);
  if (hole < 0) return { ok: false, why: 'Every hole is planted: the forest is whole' };
  const last = lastPlanted(f);
  if (last !== null && last >= day) return { ok: false, why: `One tree a day: plant the next one on day ${last + 1}` };
  return { ok: true, hole };
}

/** A tree planted in the next free hole. */
export function plantTree(f0: Partial<ForestState> | undefined, id: SaplingId, day: number): ForestState {
  const f = forestOf(f0);
  const r = canPlant(f, id, day);
  if (!r.ok) return f;
  const holes = f.holes.slice();
  holes[r.hole] = { id, day };
  return { ...f, holes };
}
