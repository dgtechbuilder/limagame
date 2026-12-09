/* Where the player farms changes what grows and lives on the farm (Dean, 2026-12-09). The country picked when the
   farmer is made (src/first/Create.tsx, Settings › My farmer) falls in one of five farming regions, and the region
   sets the starter crops offered and their order, the leafy green on Farm 2, the maize dish in the restaurant, the
   breed of cow and hen and the kind of fish, the native trees offered for the mini forest's planting holes, and the
   big trees outside the fence. A country can then swap in its own local names and breeds.

   Only names, looks and lists change here: the game's numbers (yields, prices, health, carbon) are the same in every
   country, so a save carries over when the country changes. "Somewhere else" plays the East African farm the game
   was first made for. No pictures or screens here, so the saved game and the tests can use it. */

import type { SaplingId } from '../forest/model';
import type { StarterCrop } from '../trials/model';

export type RegionId = 'east' | 'horn' | 'west' | 'south' | 'us';

/** A cow's coat on the 3D farm (world/models.ts cowHide). */
export type CowCoat = 'friesian' | 'red' | 'white' | 'grey' | 'nguni';
/** A cow's horns on the 3D farm: short stubs, the Ankole's great long horns, or the Fulani's tall lyre. */
export type Horns = 'short' | 'long' | 'lyre';
/** A hen's feathers on the 3D farm (world/models.ts makeChicken). */
export type HenColor = 'white' | 'brown' | 'red' | 'black' | 'barred';
/** The big trees on the map's wild edge (world/edges.ts). */
export type EdgeTree = 'umbrella' | 'palm' | 'conifer';

export interface Breed {
  /** what it is called, e.g. "Ankole" */
  name: string;
  /** one line on why farmers there keep it */
  line: string;
}

export interface Place {
  region: RegionId;
  /** the region's name, e.g. "East Africa" */
  regionName: string;
  /** the starter crops offered on walking into the farm, in this order (trials/model STARTERS) */
  starters: StarterCrop[];
  /** a starter crop's card line where the place says it differently (e.g. beans as cowpeas in West Africa) */
  starterLines: Partial<Record<StarterCrop, { label?: string; line?: string }>>;
  /** the leafy green grown on Farm 2 in the first planting period (the game's kale) */
  greens: string;
  /** the maize porridge served with it in the restaurant */
  staple: string;
  cows: Breed & { coat: CowCoat; horns: Horns };
  hens: Breed & { color: HenColor };
  fish: Breed;
  /** the 12 native trees offered for the mini forest's planting holes (forest/model SAPLINGS) */
  saplings: SaplingId[];
  edgeTree: EdgeTree;
}

/* ---------------- the five regions ---------------- */

const FRIESIAN = { name: 'Friesian', line: 'The black-and-white dairy cow: the most milk a day, if she is fed and watered well.', coat: 'friesian', horns: 'short' } as const;
const TILAPIA = { name: 'Nile tilapia', line: 'The pond fish of Africa: it grows fast on pellets and greens and sells in every market.' };

export const REGIONS: Record<RegionId, Place> = {
  east: {
    region: 'east',
    regionName: 'East Africa',
    starters: ['maize', 'beans', 'spinach', 'cabbage', 'yam'],
    starterLines: {},
    greens: 'sukuma wiki',
    staple: 'Ugali',
    cows: FRIESIAN,
    hens: { name: 'Improved Kienyeji', line: 'Village hens bred to lay more: they find much of their own food and shrug off heat.', color: 'brown' },
    fish: TILAPIA,
    saplings: ['faidherbia', 'prunus', 'moringa', 'melia', 'cordia', 'tamarind', 'marula', 'shea', 'yellowwood', 'meruoak', 'mahogany', 'waterberry'],
    edgeTree: 'umbrella',
  },
  horn: {
    region: 'horn',
    regionName: 'the Horn of Africa and the Nile',
    starters: ['maize', 'beans', 'cabbage', 'spinach'],
    starterLines: { cabbage: { line: 'Firm heads for tikil gomen, cooked with carrots and potatoes.' }, beans: { line: 'Haricot beans: quick, cheap, sold for export, and they feed the soil with nitrogen.' } },
    greens: 'gomen',
    staple: 'Genfo',
    cows: { name: 'Boran', line: 'A hardy zebu from the southern Ethiopian rangelands: it walks far for grass and lives through drought.', coat: 'white', horns: 'short' },
    hens: { name: 'Horro', line: 'An Ethiopian village hen: small, tough, and good at finding its own food.', color: 'brown' },
    fish: TILAPIA,
    saplings: ['moringa', 'cordia', 'yellowwood', 'prunus', 'faidherbia', 'melia', 'tamarind', 'hagenia', 'juniper', 'boswellia', 'gumarabic', 'marula'],
    edgeTree: 'umbrella',
  },
  west: {
    region: 'west',
    regionName: 'West Africa',
    starters: ['yam', 'maize', 'beans', 'spinach', 'cabbage'],
    starterLines: {
      yam: { line: 'West Africa’s king of crops: big tubers for pounded yam that keep for months.' },
      beans: { label: 'Cowpeas', line: 'Beans for akara and moi moi: quick, and they feed the soil with nitrogen.' },
    },
    greens: 'amaranth greens',
    staple: 'Tuwo masara',
    cows: { name: 'White Fulani', line: 'The white, lyre-horned cow of the Fulani herders: it gives milk and stands the heat.', coat: 'white', horns: 'lyre' },
    hens: { name: 'Village', line: 'Hardy hens that scratch round the yard for much of their food.', color: 'brown' },
    fish: TILAPIA,
    saplings: ['shea', 'parkia', 'mahogany', 'iroko', 'irvingia', 'kola', 'oilpalm', 'treculia', 'tamarind', 'faidherbia', 'waterberry', 'marula'],
    edgeTree: 'palm',
  },
  south: {
    region: 'south',
    regionName: 'Southern Africa',
    starters: ['maize', 'beans', 'cabbage', 'spinach'],
    starterLines: {},
    greens: 'rape greens',
    staple: 'Nshima',
    cows: { name: 'Angoni', line: 'A small, hardy zebu of the plateau: it lives on rough grass and pulls the plough.', coat: 'grey', horns: 'short' },
    hens: { name: 'Black Australorp', line: 'A big black hen that lays well and is gentle to keep.', color: 'black' },
    fish: { name: 'Three-spotted tilapia', line: 'A bream native to the Zambezi and Kafue: farmers stock it in ponds for food and sale.' },
    saplings: ['marula', 'msasa', 'mopane', 'kiaat', 'mobola', 'trichilia', 'faidherbia', 'waterberry', 'wildolive', 'capechestnut', 'yellowwood', 'prunus'],
    edgeTree: 'umbrella',
  },
  us: {
    region: 'us',
    regionName: 'North America',
    starters: ['maize', 'beans', 'spinach', 'cabbage'],
    starterLines: { maize: { line: 'Corn: dry cobs store well and sell all year.' } },
    greens: 'collard greens',
    staple: 'Grits',
    cows: { name: 'Holstein', line: 'The black-and-white dairy cow: the most milk of any breed, fed well.', coat: 'friesian', horns: 'short' },
    hens: { name: 'Rhode Island Red', line: 'A tough, friendly brown-egg layer from New England.', color: 'red' },
    fish: { name: 'Channel catfish', line: 'The most farmed fish in the United States: it grows fast in warm ponds.' },
    saplings: ['buroak', 'walnut', 'pecan', 'persimmon', 'pawpaw', 'redbud', 'elderberry', 'redcedar', 'baldcypress', 'chestnut', 'sugarmaple', 'blackcherry'],
    edgeTree: 'conifer',
  },
};

/* ---------------- each country: its region, then its own names and breeds ---------------- */

type Own = Partial<Omit<Place, 'region' | 'regionName' | 'cows' | 'hens'>> & { cows?: Place['cows']; hens?: Place['hens'] };

export const COUNTRY_PLACE: Record<string, { region: RegionId; own?: Own }> = {
  KE: { region: 'east' },
  UG: {
    region: 'east',
    own: {
      greens: 'sukuma wiki',
      staple: 'Posho',
      cows: { name: 'Ankole', line: 'The great-horned red cow of western Uganda: hardy, and its milk is rich.', coat: 'red', horns: 'long' },
      hens: { name: 'Kuroiler', line: 'A colourful dual-purpose hen: it lays well and grows big on scraps.', color: 'brown' },
    },
  },
  TZ: {
    region: 'east',
    own: {
      greens: 'sukuma wiki',
      cows: { name: 'Tanzania Shorthorn Zebu', line: 'The humped local cow: small, hardy, and it lives where exotic breeds fall sick.', coat: 'grey', horns: 'short' },
      hens: { name: 'Sasso', line: 'A hardy coloured hen that lays well and grows fast in a village yard.', color: 'brown' },
    },
  },
  RW: {
    region: 'east',
    own: {
      greens: 'sukuma wiki',
      staple: 'Ubugali',
      cows: { name: 'Inyambo', line: 'Rwanda’s long-horned Ankole cow, kept with pride for its horns and milk.', coat: 'red', horns: 'long' },
      hens: { name: 'Village', line: 'Hardy hens that scratch round the yard for much of their food.', color: 'brown' },
    },
  },
  ET: { region: 'horn' },
  ER: { region: 'horn', own: { cows: { name: 'Barka', line: 'The black-and-white dairy zebu of Eritrea’s lowlands: more milk than most local cows.', coat: 'friesian', horns: 'short' } } },
  DJ: { region: 'horn', own: { greens: 'kale' } },
  SO: { region: 'horn', own: { greens: 'kale', staple: 'Soor' } },
  SD: {
    region: 'horn',
    own: {
      greens: 'kale',
      staple: 'Aseeda',
      cows: { name: 'Butana', line: 'A red zebu of the Sudan plains and one of Africa’s best local milkers.', coat: 'red', horns: 'short' },
    },
  },
  SS: {
    region: 'horn',
    own: {
      greens: 'kale',
      staple: 'Asida',
      cows: { name: 'Nilotic long-horn', line: 'The long-horned cattle of the Dinka and Nuer: wealth, milk and pride.', coat: 'white', horns: 'long' },
    },
  },
  NG: {
    region: 'west',
    own: {
      greens: 'efo tete',
      hens: { name: 'Noiler', line: 'A Nigerian dual-purpose bird: it grows big on village feed and lays well.', color: 'brown' },
      fish: { name: 'African catfish', line: 'Nigeria’s favourite farmed fish: it grows fast and sells alive, smoked or in pepper soup.' },
    },
  },
  GH: {
    region: 'west',
    own: {
      greens: 'aleefu',
      staple: 'Banku',
      cows: { name: 'Sanga', line: 'Ghana’s hardy local cow: it stands the heat and the tsetse flies.', coat: 'red', horns: 'short' },
    },
  },
  ZA: {
    region: 'south',
    own: {
      greens: 'morogo',
      staple: 'Pap',
      cows: { name: 'Nguni', line: 'The painted cow of the Zulu and Swazi: every hide a different pattern, and tick-hardy.', coat: 'nguni', horns: 'short' },
      hens: { name: 'Potchefstroom Koekoek', line: 'A South African barred hen that lays brown eggs and does well in the yard.', color: 'barred' },
      fish: { name: 'Mozambique tilapia', line: 'The tilapia native to South Africa’s rivers: hardy in small farm dams.' },
    },
  },
  ZM: { region: 'south' },
  MW: {
    region: 'south',
    own: {
      staple: 'Nsima',
      cows: { name: 'Malawi Zebu', line: 'The humped local cow: small and hardy on the dry-season grass.', coat: 'grey', horns: 'short' },
      fish: { name: 'Chambo', line: 'Lake Malawi’s own tilapia, the fish everyone wants: farm ponds take the pressure off the lake.' },
    },
  },
  US: { region: 'us' },
  // "somewhere else" plays the East African farm the game was made for
  '': { region: 'east' },
};

/** Where a country farms: its region's list, with the country's own names and breeds on top. */
export function placeOf(country: string | null | undefined): Place {
  const c = COUNTRY_PLACE[country ?? ''] ?? COUNTRY_PLACE[''];
  return { ...REGIONS[c.region], ...c.own };
}

/* ---------------- the place now ---------------- */

let current: Place = placeOf('');

/** Play in this country's place from now on (App sets it from Settings with the currency, before each picture). */
export function setPlace(country: string | null | undefined) {
  current = placeOf(country);
}

/** Where the player farms now. */
export const place = () => current;
/** The leafy green on Farm 2, e.g. "sukuma wiki". */
export const greens = () => current.greens;
/** Its short name, as farmers say it of seeds and beds: "sukuma" for sukuma wiki, the whole name elsewhere. */
export const greensShort = () => (current.greens === 'sukuma wiki' ? 'sukuma' : current.greens);
/** The same, starting with a capital: "Sukuma wiki". */
export const Greens = () => current.greens.charAt(0).toUpperCase() + current.greens.slice(1);
