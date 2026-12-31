/* First session: farmer looks, the crops the player checks on their own farm, and every line they read.
   One review system drives every check; to add one, add an entry to SHAMBAS. */

import { kshText, withMoney } from '../money';
import { Greens, greens, greensShort } from '../region/model';
import { tr } from '../i18n/lang';

export type Call =
  | 'healthy'
  | 'water'
  | 'pests'
  | 'fertiliser'
  // the field rounds add these
  | 'flood'
  | 'disease'
  | 'weeds'
  | 'animals'
  | 'hail'
  // the newer problems on the six farms
  | 'virus'
  | 'wind'
  | 'striga'
  | 'erosion'
  | 'rodents'
  | 'plantEarly'
  | 'plantLate'
  | 'harvestEarly'
  | 'harvestLate';
export type Crop = 'maize' | 'beans' | 'kale' | 'tomato';
/** What is wrong with the problem rows. The art draws each one from this value. */
export type Condition = 'healthy' | 'armyworm' | 'drought' | 'nitrogen' | 'aphids';
export type PartId = 'crop' | 'pests' | 'soil' | 'layout';

export const NAME_SUGGESTIONS = ['Wanjiku', 'Otieno', 'Chebet'];

export interface Look {
  skin: string;
  outfit: string;
  trim: string;
  head: 'wrap' | 'cap' | 'none';
  headColor: string;
}

export const LOOKS: Look[] = [
  { skin: '#8a5634', outfit: '#2f8f4e', trim: '#f2c14e', head: 'wrap', headColor: '#d9572b' },
  { skin: '#6e4127', outfit: '#2b6cb0', trim: '#f4f1e8', head: 'cap', headColor: '#3b3b3b' },
  { skin: '#a46a43', outfit: '#b8432f', trim: '#2c2c2c', head: 'none', headColor: '#1d1d1d' },
  { skin: '#5a3420', outfit: '#7a4fa0', trim: '#f2c14e', head: 'wrap', headColor: '#1f8a70' },
];

export const CALLS: { id: Call; label: string }[] = [
  { id: 'healthy', label: 'Healthy' },
  { id: 'water', label: 'Needs water' },
  { id: 'pests', label: 'Pests' },
  { id: 'fertiliser', label: 'Needs fertiliser' },
];

export const PART_LABELS: Record<PartId, string> = {
  crop: 'The crop',
  pests: 'Pests & disease',
  soil: 'Soil & water',
  layout: 'Layout',
};

/** {name} is replaced with the farmer's name everywhere. */
export interface ShambaReview {
  id: string;
  crop: Crop;
  title: string;
  condition: Exclude<Condition, 'healthy'>;
  correct: Call;
  /** Rows (0 = nearest the path) that show the problem. The rest are healthy. */
  problemRows: number[];
  rows: number;
  /** full = first review (next part highlighted, hints on the first miss); few = later reviews. */
  hints: 'full' | 'few';
  /** First line of the review, if it differs from the default. */
  intro?: string;
  /** Real photos for some parts, by key under src/rounds/photos (e.g. "armyworm/pests"). Other parts are drawn. */
  photos?: Partial<Record<PartId, string>>;
  /** One short sentence per part, shown when the player zooms in. It points the eye, it never diagnoses. */
  captions: Record<PartId, string>;
  /** The part to show, and the sentence to read, when the call is wrong. */
  clue: { part: PartId; text: string };
  /** Result lines, one sentence each. */
  right: string;
  practice: string;
  /** Shamba to send the player to after a wrong call. Without one, they look again at the same shamba. */
  retry?: string;
  /** Stored money (src/money.ts: 1 = KSh 10) of harvest this problem costs if it is left alone (shown while the player
      checks): the farm is 4 acres, so the maize's is about 7 bags at KSh 3,600 a bag. */
  atStake: number;
}

export const SHAMBAS: Record<string, ShambaReview> = {
  first: {
    id: 'first',
    crop: 'maize',
    title: "{name}'s maize",
    condition: 'armyworm',
    correct: 'pests',
    photos: { pests: 'armyworm/pests', soil: '_normal/soil' },
    problemRows: [2, 3],
    rows: 5,
    hints: 'full',
    captions: {
      crop: 'Compare a front-row plant with a middle one.',
      pests: 'Look into the funnel.',
      soil: 'Feel the soil.',
      layout: 'Which rows differ from above?',
    },
    clue: { part: 'pests', text: 'Holes and sawdust in the funnel, {name}: something is eating it.' },
    right: 'Fall armyworm! Well read, {name}.',
    practice: 'Ash or sand in each funnel stops them early.',
    retry: 'lower',
    atStake: 2500,
  },
  lower: {
    id: 'lower',
    crop: 'maize',
    title: "{name}'s back maize",
    intro: 'Same maize, {name}. Look closely at every part.',
    condition: 'armyworm',
    correct: 'pests',
    photos: { pests: 'armyworm/pests', soil: '_normal/soil' },
    problemRows: [0, 1],
    rows: 5,
    hints: 'full',
    captions: {
      crop: 'Compare a front-row plant with a back one.',
      pests: 'Look into the funnel.',
      soil: 'Feel the soil.',
      layout: 'Which rows differ from above?',
    },
    clue: { part: 'pests', text: 'Ragged holes and sawdust mean caterpillars, {name}.' },
    right: 'Fall armyworm! You caught it, {name}.',
    practice: 'Ash or sand in each funnel stops them early.',
    atStake: 2500,
  },
  sukuma: {
    id: 'sukuma',
    crop: 'kale',
    title: "{name}'s {greens}",
    intro: 'Now your {greens}, {name}. Look at every part.',
    condition: 'drought',
    correct: 'water',
    photos: { soil: 'drought/soil' },
    problemRows: [3, 4],
    rows: 5,
    hints: 'few',
    captions: {
      crop: 'Compare the front row with the back row.',
      pests: 'Turn a leaf over.',
      soil: 'Feel the soil at the back.',
      layout: 'Find the water furrow.',
    },
    clue: { part: 'soil', text: 'No holes, {name}, but the soil at the back is cracked and dry.' },
    right: 'They are thirsty! Good eye, {name}.',
    practice: 'Water the roots in the cool morning.',
    atStake: 1250,
  },
};

/** {greens} is the leafy green where the player farms (src/region): sukuma wiki in Kenya, gomen in Ethiopia… */
export const say = (line: string, name: string) => withMoney(tr(line).replace(/\{name\}/g, name).replace(/\{greensShort\}/g, greensShort()).replace(/\{greens\}/g, greens()));

/* ------------------------------------------------------------------ */
/* The story so far: three pages, after the farmer is named and before the first walk.
   The farmer bought this farm, last season's harvest failed and lost money, and this season they start by learning
   from each mistake. Each mistake is one the game then teaches: reading the crops (the maize check), watering by
   the soil (the sukuma wiki check), and when to harvest, store and sell (the season). */

export interface StoryMistake {
  /** icon, from the review calls */
  icon: Call;
  what: string;
  lesson: string;
}

/** Page 2's replay of last season: each step a button and a short timer, then what it did. */
export interface StoryStep {
  id: 'plant' | 'care' | 'harvest';
  button: string;
  /** shown while its timer runs */
  doing: string;
  /** planting is done by hand: tap a bunch of seeds, then the bed it goes on (the guide line for each crop) */
  plant?: { maize: string; kale: string };
  /** what the step did, once its timer is done */
  after: string;
  /** the pop-up when it is done */
  cheer: Cheer;
}

/** A pop-up after a story action: a title, a line, and Continue. {name} is the farmer's name. */
export interface Cheer {
  title: string;
  line: string;
}

/** One of the morning jobs on the story's page 1: two for the crops, two for the animals. */
export interface StoryChore {
  id: 'soil' | 'seedlings' | 'cowFeed' | 'eggs';
  icon: string;
  button: string;
  doing: string;
  done: string;
}

export interface StoryPage {
  id: 'bought' | 'failed' | 'learn';
  title: string;
  lines: string[];
  /** page 1: the farmer signs for the farm (their name is written onto the deed and the signpost) */
  deed?: { title: string; owner: string; button: string; done: string; cheer: Cheer };
  /** page 1, once signed: the first morning's work, a tap and a short timer each: the soil dug for the maize and sukuma
      wiki, the seedlings watered, the cows fed and the eggs collected */
  morning?: { intro: string; chores: StoryChore[]; cheer: Cheer };
  /** page 2: last season, played a step at a time, then the sum (the = button shows the loss) */
  replay?: StoryStep[];
  sum?: { title: string; ask: string; done: string };
  /** page 3: tap each mistake to see what to do instead */
  tapHint?: string;
  /** page 2: what the season cost, in stored money (src/money.ts: 1 = KSh 10); the third is the first less the second */
  ledger?: { label: string; ksh: number; kind: 'out' | 'in' | 'lost' }[];
  /** page 3: last season's mistakes, each with what to do instead */
  mistakes?: StoryMistake[];
  button: string;
}

export const STORY: StoryPage[] = [
  {
    id: 'bought',
    title: 'A farm of my own',
    lines: [
      'For years, {name} saved from a job in town, and bought this farm: red soil, a water tank, a small hut, and two cows and four hens borrowed from a neighbour for the first season.',
      'The plan: plant maize and {greens}, return at harvest, sell.',
    ],
    deed: {
      title: 'Title deed',
      owner: 'Owner',
      button: 'Sign for my farm',
      done: 'Signed. This farm is yours, {name}.',
      cheer: { title: 'Congratulations!', line: 'Hi {name}, welcome to your farm.' },
    },
    morning: {
      intro: 'Your first morning: get the land ready for the crops, then care for the cows and hens:',
      chores: [
        { id: 'soil', icon: '⛏️', button: 'Prepare the soil', doing: 'Digging…', done: 'Soil ready' },
        { id: 'seedlings', icon: '🌱', button: 'Water the seedlings', doing: 'Watering…', done: 'Watered' },
        { id: 'cowFeed', icon: '🌾', button: 'Feed the cows', doing: 'Hay in…', done: 'Fed' },
        { id: 'eggs', icon: '🥚', button: 'Collect the eggs', doing: 'Collecting…', done: 'Collected' },
      ],
      cheer: { title: 'Well done, {name}!', line: 'The beds are dug and the seedlings are watered for the maize and {greens}. Fed every day, cows give milk and hens lay eggs: today\'s milk and a tray of eggs wait in the farmhouse, sell them from the cow pen.' },
    },
    button: 'Next',
  },
  {
    id: 'failed',
    title: 'Last season’s Harvest results',
    lines: ['Last season, step by step. Press each one, {name}.'],
    replay: [
      {
        id: 'plant',
        button: 'Plant the season',
        doing: 'Planting maize and {greens}…',
        plant: {
          maize: 'Tap the maize seeds, then tap the maize bed to sow them.',
          kale: 'Now tap the {greensShort} seeds, then tap the {greensShort} bed.',
        },
        after: 'Seed, fertiliser and labour went in: {money:9500} spent.',
        cheer: { title: 'Well done, {name}!', line: 'Your crops are in. The season has begun.' },
      },
      {
        id: 'care',
        button: 'Weed the farm',
        doing: 'Pulling the weeds…',
        after: 'Weeded, but nobody looked closely: caterpillars ate the maize, and the back {greensShort} dried out.',
        cheer: { title: 'Good job!', line: 'The weeds are out of your farm, {name}.' },
      },
      {
        id: 'harvest',
        button: 'Harvest',
        doing: 'Harvesting…',
        after: 'Only a little was left to sell, 10 bags: {money:3600}.',
        cheer: { title: 'Congratulations!', line: 'Your first harvest is done, {name}.' },
      },
    ],
    sum: { title: 'Your first harvest: here is the financial result', ask: 'Press = to see how the season went.', done: 'Most of the money was lost.' },
    ledger: [
      // a 4-acre farm (src/farmSize.ts): about KSh 24,000 an acre of seed, fertiliser and labour, as the six farms cost;
      // 10 bags of maize sold at KSh 3,600 (trials/model.ts PRICE_BY_QUALITY)
      { label: 'Spent on seed, fertiliser and labour', ksh: 9500, kind: 'out' },
      { label: 'Earned from the harvest', ksh: 3600, kind: 'in' },
      { label: 'Lost', ksh: 5900, kind: 'lost' },
    ],
    button: 'Next',
  },
  {
    id: 'learn',
    title: 'What went wrong',
    lines: ['This season, {name} learns from each mistake.'],
    tapHint: 'Tap each mistake to see what to do instead.',
    mistakes: [
      { icon: 'pests', what: 'Checked the crops only now and then.', lesson: 'Walk every bed every 2 days. Check funnels and under leaves; treat pests the same day.' },
      { icon: 'water', what: 'Watered when it was easy.', lesson: 'Feel the soil every 2 days; water the roots when dry a finger deep. Recheck after planting, weeding and top-dressing.' },
      { icon: 'harvestEarly', what: 'Sold everything at harvest, at the lowest price.', lesson: 'Dry the maize, store it sealed, and sell in batches as the price rises.' },
    ],
    button: 'Start with my maize',
  },
];

/** Stored money on screen, in the player's currency (src/money.ts). */
export const ksh = kshText;

/** How long each step of the story's replay of last season takes (seconds). */
export const STORY_STEP_S = 2;

/** How long each of the animals' morning jobs on page 1 takes (seconds). */
export const STORY_CHORE_S = 1.2;

/* ------------------------------------------------------------------ */
/* The farm update: on arriving at the maize, before the first check, how this season is going. The numbers make one
   story with the checks: what is at stake on the maize and the sukuma wiki (SHAMBAS[…].atStake) is about what the
   season stands to lose, so catching both problems turns a loss back towards breaking even. */

export const FARM_UPDATE = {
  weeks: 7,
  /** spent so far this season: seed, fertilizer and labour (stored money: KSh 54,000) */
  spent: 5400,
  /** what the harvest would bring at this rate (stored money: KSh 15,000). Catching both problems saves their stakes
      (2,500 + 1,250), which brings it to 5,250: about what was spent, a loss turned towards breaking even. */
  atThisRate: 1500,
  title: 'How your farm is doing',
  lines: [
    'Your farm has been running for {weeks} weeks this season, {name}. You have spent {spent}.',
    'At this rate, you will lose most of that money again.',
  ],
  crops: [
    { crop: 'maize' as Crop, name: 'Maize', sign: 'Some rows look ragged.', stake: 'first' },
    { crop: 'kale' as Crop, get name() {
      return Greens();
    }, sign: 'The back rows look dull.', stake: 'sukuma' },
  ],
  button: 'Check my maize',
};

/** What a problem puts at stake, in words for the check screen. */
export const stakeLine = (n: number) => tr('Left alone, this costs about {money} of harvest.').replace('{money}', ksh(n));
export const savedLine = (n: number) => tr('Caught in time: about {money} of harvest saved.').replace('{money}', ksh(n));
