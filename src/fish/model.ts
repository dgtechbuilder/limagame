/* The fish pond in the animal section, beside the chicken coop: a lined pond of Nile tilapia under a bird net, and the
   aquaculture training that runs it, step by step, like the crops' farming steps and the animals' daily care.

   The training is six steps, in order (STEPS): prepare the pond, stock the fingerlings, feed them, keep the water
   right, check the fish, harvest and sell. The first two are one-off jobs done on the farm (each teaches one thing);
   from stocking on, the fish need their daily care (a morning feed, an evening feed, a water check and a walk round
   the bird net), a tap-on-the-
   body check (src/inspect, subject 'fish'), and at plate size they are netted and sold. Then the pond is drained and
   the next cycle starts at step 1 again.

   The bird net: checked and its small tears tied up, it keeps herons, kingfishers and fish eagles off the fish. Left
   unchecked for FISH.netOpen days in a row it tears open: birds dive through and fly off with fish each night, and the
   whole animal section looks unwatched, so thieves and predators come for the fish, the hens and the cows too
   (src/security). Mending a torn net costs twine and a patch. No screens here (FishPond.tsx shows it; the reducer is in src/state.ts).

   Numbers are estimates for learning, not advice. A 100 m² pond of 300 all-male tilapia fingerlings (3 a m², the
   usual stocking rate for a fertilised and fed pond in Kenya) grows them from about 10 g to plate size (250 g) in
   five to six months on floating pellets; the game runs those months in about a week of farm days. Prices are in
   stored money (src/money.ts: 1 = KSh 10). */

export type FishStepId = 'pond' | 'stock' | 'feed' | 'water' | 'health' | 'harvest';
export type FishTaskId = 'drain' | 'lime' | 'fill' | 'screen' | 'buy' | 'float' | 'release' | 'dawn';
export type FishCareId = 'feedAm' | 'feedPm' | 'water' | 'net';
export type FishTab = 'today' | 'steps' | 'health' | 'harvest';

/** One thing to do in a training step. `once`: a job done once a cycle; `care`: the daily care (done once a day);
    `exam`: the fish check; `harvest`: netting and selling the fish. */
export interface FishTask {
  id: FishTaskId | FishCareId | 'exam' | 'harvest';
  kind: 'once' | 'care' | 'exam' | 'harvest';
  label: string;
  /** what the farmer does, in one line */
  does: string;
  /** the lesson it teaches, shown once it is done */
  tip: string;
  /** stored money (0: free) */
  cost: number;
  /** a Farm words card (src/learn/glossary.ts), for its ⓘ */
  term?: string;
}

export interface FishStep {
  id: FishStepId;
  n: number;
  label: string;
  /** why this step matters, in one line */
  purpose: string;
  icon: string;
  tasks: FishTask[];
}

export const FISH = {
  /** the pond's size, in m² (10 m × 10 m, about a metre deep) */
  m2: 100,
  /** fingerlings stocked: 3 a m² */
  stock: 300,
  /** a fingerling's weight when it goes in, and plate size, in grams */
  startG: 10,
  harvestG: 250,
  /** grams an average fish puts on from one good feed */
  perFeed: 20,
  maxG: 400,
  /** the water is checked at least this often (days); past it, fish die short of oxygen at dawn */
  waterEvery: 2,
  /** the share of the fish lost on such a dawn */
  gaspLoss: 0.06,
  /** the bird net tears open after this many days in a row without a check (src/security: birds and thieves then) */
  netOpen: 4,
  /** stored money: twine and a patch of net to mend a torn net (KSh 250) */
  mendCost: 25,
  /** stored money: a feed of floating pellets (about 7 kg at KSh 130), and a kilo of fish at the farm gate (KSh 380) */
  feedCost: 90,
  pricePerKg: 38,
  /** stored money: a fingerling bought on its own (KSh 10), the most fish the pond holds, and how many come in a bag */
  fingerling: 1,
  maxFish: 600,
  bag: 50,
  /** points: a one-off job, a day's care job, the harvest */
  points: { task: 15, care: 5, harvest: 60 },
} as const;

export const STEPS: FishStep[] = [
  {
    id: 'pond',
    n: 1,
    label: 'Prepare the pond',
    purpose: 'A clean, limed, green pond grows healthy fish',
    icon: '🪣',
    tasks: [
      { id: 'drain', kind: 'once', label: 'Drain and dry the bottom', does: 'Let the bottom dry until it cracks.', tip: 'Drying kills the pests, snails and fish-eating bugs left from last time.', cost: 0 },
      { id: 'lime', kind: 'once', label: 'Spread lime', does: '10 kg of agricultural lime over the bottom.', tip: 'Lime sweetens acid soil so the water can turn green with plankton.', cost: 20, term: 'pondLime' },
      { id: 'fill', kind: 'once', label: 'Fill and add manure', does: 'Fill a metre deep, then a bag of chicken manure.', tip: 'In a week the water turns pea-green: plankton, the fish’s first food.', cost: 15 },
      { id: 'screen', kind: 'once', label: 'Screen the inlet', does: 'Fine mesh on the inlet and the outlet pipes.', tip: 'Mesh keeps wild fish and frogs out, and your fingerlings in.', cost: 10 },
    ],
  },
  {
    id: 'stock',
    n: 2,
    label: 'Stock the fingerlings',
    purpose: 'Healthy young fish, put in gently',
    icon: '🐟',
    tasks: [
      { id: 'buy', kind: 'once', label: 'Buy 300 fingerlings', does: 'All-male Nile tilapia from a certified hatchery: 3 a m².', tip: 'All-male fish grow bigger and do not breed until the pond is crowded.', cost: 300, term: 'fingerling' },
      { id: 'float', kind: 'once', label: 'Float the bags', does: 'Float the closed bags on the pond for 15 minutes.', tip: 'The pond warms the bag water slowly, so the fish are not shocked.', cost: 0 },
      { id: 'release', kind: 'once', label: 'Release them at dawn', does: 'Tip the bags in slowly in the cool of the morning.', tip: 'Cool water holds more oxygen: count any dead fish as they go in.', cost: 0 },
    ],
  },
  {
    id: 'feed',
    n: 3,
    label: 'Feed them well',
    purpose: 'Feed is most of the cost: give what they eat',
    icon: '🌾',
    tasks: [
      { id: 'feedAm', kind: 'care', label: 'Morning feed', does: 'Scatter floating pellets on the feeding spot.', tip: 'Give only what they clear in 5 minutes: left feed rots and uses up oxygen.', cost: FISH.feedCost, term: 'fishPellets' },
      { id: 'feedPm', kind: 'care', label: 'Evening feed', does: 'The second feed, at the same spot.', tip: 'Two feeds a day at the same time and place: the fish learn to come.', cost: FISH.feedCost, term: 'fishPellets' },
    ],
  },
  {
    id: 'water',
    n: 4,
    label: 'Mind the water and the net',
    purpose: 'Fish breathe the water, and birds and thieves want them',
    icon: '💧',
    tasks: [
      { id: 'water', kind: 'care', label: 'Check the water', does: 'Lower a Secchi disc; top up with fresh water.', tip: 'Losing sight of the disc at 30 to 40 cm means good green water.', cost: 0, term: 'secchi' },
      { id: 'net', kind: 'care', label: 'Check the bird net', does: 'Walk round the net over the pond; tie up any tears.', tip: `A hole lets herons and kingfishers in. Left ${FISH.netOpen} days, the net tears open.`, cost: 0, term: 'birdNet' },
      { id: 'dawn', kind: 'once', label: 'Look for gasping at dawn', does: 'At first light, watch the surface for gulping fish.', tip: 'Fish gulping air at dawn are short of oxygen: stop feeding, let fresh water in.', cost: 0 },
    ],
  },
  {
    id: 'health',
    n: 5,
    label: 'Check the fish',
    purpose: 'Catch disease early, fish by fish',
    icon: '🔍',
    tasks: [{ id: 'exam', kind: 'exam', label: 'Examine a fish', does: 'Net one fish: tap its eyes, gills, fins and skin, then the pond.', tip: 'Red gills, clear eyes and flat, shiny scales: a healthy fish.', cost: 0 }],
  },
  {
    id: 'harvest',
    n: 6,
    label: 'Harvest and sell',
    purpose: 'Net them at plate size, sell them fresh',
    icon: '🧺',
    tasks: [{ id: 'harvest', kind: 'harvest', label: 'Net and sell the fish', does: `Pull a seine net through at ${FISH.harvestG} g, then drain the pond.`, tip: 'Stop feeding a day before, harvest in the cool morning, sell them the same day.', cost: 0, term: 'tilapia' }],
  },
];

export const CARE_IDS: FishCareId[] = ['feedAm', 'feedPm', 'water', 'net'];
export const ONCE_IDS: FishTaskId[] = ['drain', 'lime', 'fill', 'screen', 'buy', 'float', 'release', 'dawn'];

export const taskOf = (id: FishTask['id']) => STEPS.flatMap(s => s.tasks).find(t => t.id === id)!;
export const stepOfTask = (id: FishTask['id']) => STEPS.find(s => s.tasks.some(t => t.id === id))!;

export interface FishHarvest {
  day: number;
  fish: number;
  kg: number;
  coins: number;
}

export interface FishState {
  /** the cycle the pond is on (1, 2, …): each one is the six steps again */
  cycle: number;
  /** what this cycle has done: one-off jobs, each daily care at least once, 'exam' */
  done: string[];
  /** every job ever done, across cycles (the training record) */
  learned: string[];
  /** the farm day the fish went in, or null (the pond is empty) */
  stocked: number | null;
  fish: number;
  /** an average fish's weight, in grams */
  grams: number;
  /** each daily care job, and the farm day it was last done */
  care: Partial<Record<FishCareId, number>>;
  /** fish lost this cycle */
  lost: number;
  harvests: FishHarvest[];
  /** the farm day fish were last netted for the farm gate (src/livestock: once a day, like the eggs) */
  netted?: number;
}

export const newFish = (): FishState => ({ cycle: 1, done: [], learned: [], stocked: null, fish: 0, grams: 0, care: {}, lost: 0, harvests: [] });
export const fishOf = (f: Partial<FishState> | undefined): FishState => ({ ...newFish(), ...(f ?? {}) });

/** A training step is done this cycle. */
export function stepDone(f: FishState, id: FishStepId): boolean {
  if (id === 'harvest') return false;
  return STEPS.find(s => s.id === id)!.tasks.every(t => f.done.includes(t.id));
}

/** The step the pond is on: the first one not done. */
export const currentStep = (f: FishState): FishStep => STEPS.find(s => !stepDone(f, s.id)) ?? STEPS[STEPS.length - 1];

/** A step can be worked on: every step before it is done (the daily care and the dawn check need fish in the pond). */
export function stepOpen(f: FishState, id: FishStepId): boolean {
  const i = STEPS.findIndex(s => s.id === id);
  return STEPS.slice(0, i).every(s => stepDone(f, s.id));
}

/** The fish are at plate size. */
export const ready = (f: FishState) => f.stocked !== null && f.fish > 0 && f.grams >= FISH.harvestG;
/** Feeds still to give before plate size. */
export const feedsLeft = (f: FishState) => (f.stocked === null ? null : Math.max(0, Math.ceil((FISH.harvestG - f.grams) / FISH.perFeed)));
/** What the fish would weigh and fetch if netted now. */
export const kgNow = (f: FishState) => Math.round((f.fish * f.grams) / 100) / 10;
export const valueNow = (f: FishState) => Math.round(kgNow(f) * FISH.pricePerKg);
export const careDone = (f: FishState, id: FishCareId, day: number) => f.care[id] === day;
/** The water has gone unchecked too long: the fish gasp at dawn. */
export const waterOverdue = (f: FishState, day: number) => f.stocked !== null && day - (f.care.water ?? f.stocked) >= FISH.waterEvery;

/** Days since the bird net was last checked (counted from stocking until the first check); 0 with no fish in. */
export const netDays = (f: FishState, day: number) => (f.stocked === null ? 0 : day - (f.care.net ?? f.stocked));
/** The net has gone unchecked FISH.netOpen days in a row: it is torn open and birds get in. */
export const netTorn = (f: FishState, day: number) => f.stocked !== null && netDays(f, day) >= FISH.netOpen;

const learn = (f: FishState, id: string): FishState => ({ ...f, done: f.done.includes(id) ? f.done : [...f.done, id], learned: f.learned.includes(id) ? f.learned : [...f.learned, id] });

type Result = { f: FishState; cost: number; points: number; text: string } | { error: string };

/** A one-off job of the training (drain, lime, … the dawn check). In order: every step before it done, and every job
    before it in its own step. */
export function doTask(f0: Partial<FishState> | undefined, id: FishTaskId, day: number, coins: number): Result {
  const f = fishOf(f0);
  const t = taskOf(id);
  const step = stepOfTask(id);
  if (f.done.includes(id)) return { error: `${t.label}: done this cycle` };
  if (!stepOpen(f, step.id)) return { error: `First: ${currentStep(f).label.toLowerCase()} (step ${currentStep(f).n})` };
  const before = step.tasks.slice(0, step.tasks.findIndex(x => x.id === id)).find(x => x.kind === 'once' && !f.done.includes(x.id));
  if (before) return { error: `First: ${before.label.toLowerCase()}` };
  if (id === 'dawn' && f.stocked === null) return { error: 'No fish in the pond yet' };
  if (coins < t.cost) return { error: `You need ${t.cost - coins} more for that` };
  let next = learn(f, id);
  if (id === 'release') next = { ...next, stocked: day, fish: FISH.stock, grams: FISH.startG, lost: 0, care: {} };
  return { f: next, cost: t.cost, points: FISH.points.task, text: `${t.label}: done. ${t.tip}` };
}

/** A day's care: a feed (the fish grow; a dawn with the water unchecked too long loses some), or the water check.
    `grow`: the share of a good feed the fish put on, from their health and any problem showing (src/livestock
    fishGrowth: 1 for healthy fish). */
export function doCare(f0: Partial<FishState> | undefined, id: FishCareId, day: number, coins: number, grow = 1): Result {
  const f = fishOf(f0);
  const t = taskOf(id);
  if (f.stocked === null) return { error: 'No fish in the pond yet: stock the fingerlings first (step 2)' };
  // every fish netted for the farm gate: nothing to feed, and no pellets wasted on an empty pond
  if (f.fish <= 0) return { error: 'The pond is empty: buy fingerlings to stock it again' };
  if (careDone(f, id, day)) return { error: `${t.label}: done today` };
  const torn = id === 'net' && netTorn(f, day);
  const cost = torn ? FISH.mendCost : t.cost;
  if (coins < cost) return { error: `You need ${cost - coins} more for ${torn ? 'twine and a patch' : 'the pellets'}` };
  let next = learn({ ...f, care: { ...f.care, [id]: day } }, id);
  if (id === 'net')
    return torn
      ? { f: next, cost, points: FISH.points.care, text: `Net mended: it had gone ${netDays(f, day)} days unchecked and torn open. Patched with twine: birds are kept out again` }
      : { f: next, cost: 0, points: FISH.points.care, text: 'Bird net checked: a small tear tied up before anything got in' };
  if (id === 'water') return { f: next, cost: 0, points: FISH.points.care, text: `Water checked: the disc goes out of sight at 35 cm, good green water · topped up` };
  let text = `${t.label}: pellets gone in 5 minutes`;
  if (waterOverdue(f, day)) {
    const dead = Math.min(f.fish, Math.max(1, Math.round(f.fish * FISH.gaspLoss)));
    next = { ...next, fish: f.fish - dead, lost: f.lost + dead };
    text = `${dead} fish died gasping at dawn: the water was not checked for ${day - (f.care.water ?? f.stocked)} days. Check it every day`;
  }
  const gain = Math.max(1, Math.round(FISH.perFeed * Math.max(0, Math.min(1, grow))));
  if (gain < FISH.perFeed) text = `${text} · sickly fish grow slowly: +${gain} g, not ${FISH.perFeed}`;
  next = { ...next, grams: Math.min(FISH.maxG, next.grams + gain) };
  return { f: next, cost: t.cost, points: FISH.points.care, text: `${text} · fish ${next.grams} g` };
}

/** The fish check done all over (src/inspect checkDone): step 5, once the fish are in. */
export function examined(f0: Partial<FishState> | undefined): FishState {
  const f = fishOf(f0);
  return f.stocked === null ? f : learn(f, 'exam');
}

/** Fish taken out of the pond (by birds through a torn net, or thieves at night: src/security). */
export function takeFish(f0: Partial<FishState> | undefined, n: number): FishState {
  const f = fishOf(f0);
  const k = Math.min(f.fish, Math.max(0, n));
  return { ...f, fish: f.fish - k, lost: f.lost + k };
}

/** Fingerlings bought and put in the pond (from the pond's buy card or Animals › Herd). Into an empty pond, the
    hatchery's team gets it ready first (the training's steps 1 and 2 count as done this cycle, not as learned), and
    the fish's daily care starts; into a stocked pond they join the school, and the average weight drops. */
export function stockFish(f0: Partial<FishState> | undefined, n: number, day: number, coins: number): { f: FishState; cost: number; text: string } | { error: string } {
  const f = fishOf(f0);
  const add = Math.round(n);
  if (add <= 0) return { error: 'Net fish to sell them (Animals › Today)' };
  const room = FISH.maxFish - (f.stocked === null ? 0 : f.fish);
  if (room <= 0) return { error: `The pond holds at most ${FISH.maxFish} fish` };
  const k = Math.min(add, room);
  const cost = k * FISH.fingerling;
  if (coins < cost) return { error: `You need ${cost - coins} more for ${k} fingerlings` };
  if (f.stocked === null || f.fish <= 0) {
    const ready = STEPS.filter(s => s.id === 'pond' || s.id === 'stock').flatMap(s => s.tasks.map(t => t.id));
    return {
      f: { ...f, done: [...new Set([...f.done, ...ready])], stocked: day, fish: k, grams: FISH.startG, care: {}, lost: 0 },
      cost,
      text: `${k} tilapia fingerlings into the pond: feed them twice a day`,
    };
  }
  const grams = Math.round((f.fish * f.grams + k * FISH.startG) / (f.fish + k));
  return { f: { ...f, fish: f.fish + k, grams }, cost, text: `${k} more fingerlings join the school · ${f.fish + k} fish` };
}

/** Net a few of the biggest fish for the farm gate, once a day, as eggs are collected (`most`, from `fromG` grams).
    What they fetch is the pond's price a kilo. */
export function netForSale(f0: Partial<FishState> | undefined, day: number, most: number, fromG: number): { f: FishState; fish: number; kg: number; coins: number; text: string } | { error: string } {
  const f = fishOf(f0);
  if (f.stocked === null || f.fish <= 0) return { error: 'No fish in the pond yet' };
  if (f.netted === day) return { error: 'Fish netted for the farm gate today already' };
  if (f.grams < fromG) return { error: `Not yet: the fish are ${f.grams} g; net some from ${fromG} g` };
  const fish = Math.min(most, f.fish);
  const kg = Math.round((fish * f.grams) / 100) / 10;
  const coins = Math.round(kg * FISH.pricePerKg);
  return { f: { ...f, fish: f.fish - fish, netted: day }, fish, kg, coins, text: `${fish} tilapia netted and sold fresh at the farm gate: ${kg} kg` };
}

/** Net and sell the fish at plate size; the pond is drained and the next cycle starts at step 1. */
export function harvest(f0: Partial<FishState> | undefined, day: number): { f: FishState; coins: number; kg: number; fish: number; text: string } | { error: string } {
  const f = fishOf(f0);
  if (f.stocked === null) return { error: 'No fish in the pond yet' };
  const open = STEPS.slice(0, 5).find(s => !stepDone(f, s.id));
  if (open) return { error: `First: ${open.label.toLowerCase()} (step ${open.n})` };
  if (!ready(f)) return { error: `Not yet: the fish are ${f.grams} g, plate size is ${FISH.harvestG} g (${feedsLeft(f)} more feeds)` };
  const kg = kgNow(f);
  const coins = valueNow(f);
  const fish = f.fish;
  return {
    f: { ...newFish(), cycle: f.cycle + 1, learned: f.learned.includes('harvest') ? f.learned : [...f.learned, 'harvest'], harvests: [...f.harvests, { day, fish, kg, coins }] },
    coins,
    kg,
    fish,
    text: `${fish} tilapia netted: ${kg} kg sold fresh`,
  };
}

/** How far through the training this cycle is, 0 to 1 (the harvest counts as the last step). */
export function progress(f: FishState): number {
  const all = STEPS.flatMap(s => s.tasks).length;
  return f.done.filter(id => STEPS.some(s => s.tasks.some(t => t.id === id))).length / all;
}
