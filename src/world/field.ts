/* The farm world's field work: what each of the six farms needs doing by hand, tile by tile.

   A farm is 4 × 5 tiles, and each tile is one of its 20 plots (Plot 1 at the back left, plots/data.ts). The plots
   make 4 rows of 5 (a row runs from the back of the farm to the front). Clearing and planting are done a row at a
   time with a button (PLOT_WORK_S each); the other jobs (fertilize, cut weeds, water,
   spray, harvest…) by walking over the plots with the right tool or load. The work done is a bit mask per farm and
   job, one bit per plot.
   No pictures or three.js here, so the saved game can use it. */

import { treatmentOf } from '../care/treatments';
import { PRESCRIBE, followUpTitle } from '../care/data';
import { PLOTS_PER_FARM, ROUTINE, ROUTINE_JOBS, type PlotKind, type RoutineJob } from '../plots/data';
import {
  CHECK_DAYS,
  DAMAGE,
  CROP_WORDS,
  canTreat,
  checkKey,
  cropOf,
  currentDay,
  hazardFor,
  isResting,
  plotsOf,
  routineApplies,
  routineDone,
  type FollowUp,
  type Plan,
  type Trial,
  type TrialHazard,
} from '../trials/model';

export const COLS = 4;
export const ROWS = 5;
export const TILES = COLS * ROWS;
/** How far from the farmer a tile gets worked: two passes cover a farm's four columns. */
export const WORK_REACH = 1.3;
export const FULL = (1 << TILES) - 1;
/** world units per tile */
export const TILE = 1.2;

/** Plot centres in the world (x right, z towards the camera): Farms 1–3 in the back row, 4–6 in front. */
export const PLOTS: { x: number; z: number }[] = [
  { x: -8, z: -4.6 },
  { x: 0, z: -4.6 },
  { x: 8, z: -4.6 },
  { x: -8, z: 4.6 },
  { x: 0, z: 4.6 },
  { x: 8, z: 4.6 },
];
export const PLOT_W = COLS * TILE;
export const PLOT_D = ROWS * TILE;

/** A plot is one tile. */
export const plotMask = (plot: number) => 1 << plot;
/** The plots in a mask. */
export const plotsIn = (bits: number) => Array.from({ length: PLOTS_PER_FARM }, (_, p) => p).filter(p => bits & plotMask(p));

/** A farm's plots in rows: 4 rows (one per tile column), each of 5 plots from the back of the farm to the front. */
export const FARM_ROWS = COLS;
/** The row a plot is in (0 = the left-hand row). */
export const rowOf = (plot: number) => plot % COLS;
/** Every plot of a row, as a mask. */
export const rowMask = (row: number) => Array.from({ length: ROWS }, (_, r) => 1 << (r * COLS + row)).reduce((m, b) => m | b, 0);
export const rowName = (row: number) => `Row ${row + 1}`;
/** The rows with plots still to do, given the plots needed and those done. */
export const rowsLeft = (need: number, done: number) => Array.from({ length: FARM_ROWS }, (_, r) => r).filter(r => rowMask(r) & need & ~done).length;

/** Clearing and planting are done one row at a time with a button: this long each (seconds). */
export const PLOT_WORK_S = 3;
/** The jobs done row by row with a button, not by walking over the plots. */
export const BUTTON_JOBS = ['prep', 'sow'] as const;
/** The farm and plot a point of the world is on, or null. */
export function plotAt(x: number, z: number): { farm: number; plot: number } | null {
  for (let farm = 0; farm < PLOTS.length; farm++) {
    const p = PLOTS[farm];
    const col = Math.floor((x - (p.x - PLOT_W / 2)) / TILE);
    const row = Math.floor((z - (p.z - PLOT_D / 2)) / TILE);
    if (col >= 0 && col < COLS && row >= 0 && row < ROWS) return { farm, plot: row * COLS + col };
  }
  return null;
}

export function tileCenter(farm: number, i: number) {
  const p = PLOTS[farm];
  const col = i % COLS;
  const row = Math.floor(i / COLS);
  return { x: p.x + (col - (COLS - 1) / 2) * TILE, z: p.z + (row - (ROWS - 1) / 2) * TILE };
}

/** The greenhouse (src/greenhouse), where Farm 7 was: left of the market path at the bottom of the farm. Glass walls
    w × d, four raised beds inside (Bed 1 back left, Bed 2 back right, Bed 3 front left, Bed 4 front right), its door in
    the wall that faces the market path. */
export const GREENHOUSE_AT = { x: -7.4, z: 13.0, w: 5.0, d: 3.8 };
export const GH_BED = { w: 2.0, d: 1.25 };
export const ghBedCenter = (i: number) => ({ x: GREENHOUSE_AT.x + (i % 2 ? 1.25 : -1.25), z: GREENHOUSE_AT.z + (i < 2 ? -0.9 : 0.9) });
/** The storehouse (src/storehouse), where Farm 8 was: right of the market path. Its door is in the back wall, by the lane. */
export const STOREHOUSE_AT = { x: 7.4, z: 13.0, w: 5.0, d: 3.8, door: 1.6 };
/** The storage annex: a second building against the storehouse's right-hand wall, built like a big freezer (the cold
    room). Its own freezer door is in the front wall, facing the camera. */
export const STORAGE_AT = { x: STOREHOUSE_AT.x + STOREHOUSE_AT.w / 2 + 1.5, z: 13.2, w: 3.0, d: 3.2, h: 2.25 };

/** The walk-in buildings' places on the farm (built in src/world/models.ts: their sizes, doors and insides). The
    farmhouse at the top of the yard, right of the animal section, the tool shed on the left (open to the yard), and
    the tractor's garage right behind where the tractor waits (the tractor at x -17.4, z 6.4 faces +x, so behind is
    towards the west fence). */
export const HOUSE_AT = { x: 6.6, z: -18.4 };
/** The animal section, along the back fence on the left: the cow pen (x -21.4 to -12.0), then the chicken coop, then
    the fish pond under its bird net, with a packed-earth yard in front of them. The farmhouse stands to its right.
    The chicken coop (src/livestock), w by d, right of the cow pen: see-through, so its perches and nest boxes show,
    and its run (where the hens wander and are fed) in front of it. */
export const COOP_AT = { x: -7.9, z: -18.9, w: 3.2, d: 2.2 };
/** The fish pond (src/fish), right of the coop: an oval pond, w by d, its long side to the camera, under a bird net
    on posts. Its feeding spot is at its right end, between the pond and the farmhouse (src/onsite/spots.ts). */
export const FISH_POND_AT = { x: -1.7, z: -17.1, w: 4.2, d: 3.0 };
/** What keeps the farm safe at night, as the farm draws it (src/security), and where each stands: together on the
    grass behind the fish pond's feeding spot, between the pond and the farmhouse. The kennel sits at the back against
    the house's wall with the dog sat up beside it, the security light stands at the house's corner, turned to light the
    pond and the animal section's yard, and the watchman stands in front of them. All stay behind the feeding spot, so
    the ways to it from the yard and the farmhouse's path, and the ways to the pond's other sides, stay clear. */
export const SECURITY_SPOTS = {
  kennel: { x: 2.75, z: -19.5 },
  dog: { x: 2.2, z: -18.45 },
  light: { x: 2.95, z: -17.75 },
  watchman: { x: 2.15, z: -17.6 },
};
export const TOOL_SHED_AT = { x: -18.75, z: 0 };
export const GARAGE_AT = { x: -20.5, z: 6.4 };

/** Where the farm's sign stands: at the path side, below the plot. */
export const signOf = (farm: number) => ({ x: PLOTS[farm].x + PLOT_W / 2 + 0.35, z: PLOTS[farm].z + PLOT_D / 2 + 0.3 });

export type Carry = 'seeds' | 'fertilizer' | 'water' | 'sprayer' | null;

export const CARRY_NAME: Record<Exclude<Carry, null>, string> = {
  seeds: 'Seed sack',
  fertilizer: 'Fertilizer bag',
  water: 'Watering can',
  sprayer: 'Sprayer',
};

export interface Field {
  /** the cycle this work belongs to; a new cycle starts with an empty field */
  cycle: number;
  /** done tiles, by `${farm}:${job}` */
  marks: Record<string, number>;
  carry: Carry;
  /** the tractor or oxen have been hired this cycle */
  hired: boolean;
  /** tiles done from the tractor seat, by `${farm}:${job}` (the tractor bonus counts these) */
  byTractor?: Record<string, number>;
  /** the farm jobs whose tractor bonus has been paid this cycle, as `${farm}:${job}` */
  bonus?: string[];
}

export const emptyField = (cycle = 0): Field => ({ cycle, marks: {}, carry: null, hired: false });

/** A treatment the farmer does by hand after reading a problem right. The newer problems add: uproot (pull and burn
    plants sick with the virus), prop (stand flattened plants up and earth them up), pull (pull striga), trench (dig
    trenches across the slope), trap (set traps on the rats' runs), and mulch (cut weeds, or cover bare soil, and lay
    the mulch: a way of treating, care/treatments.ts). */
export type TreatJob = 'weed' | 'water' | 'feed' | 'spray' | 'drain' | 'goat' | 'birds' | 'uproot' | 'prop' | 'pull' | 'trench' | 'trap' | 'mulch';

export const TREAT_JOB: Partial<Record<TrialHazard, TreatJob>> = {
  weeds: 'weed',
  drought: 'water',
  nitrogen: 'feed',
  armyworm: 'spray',
  aphids: 'spray',
  disease: 'spray',
  flood: 'drain',
  livestock: 'goat',
  wildlife: 'birds',
  virus: 'uproot',
  wind: 'prop',
  striga: 'pull',
  erosion: 'trench',
  rodents: 'trap',
};

/** The work by hand for a problem, the way the farmer chose to treat it: the way's own job (weeding with a herbicide
    is a spray job) or the problem's usual one. */
export function jobOf(h: TrialHazard, way?: string): TreatJob | undefined {
  return treatmentOf(h, way)?.job ?? TREAT_JOB[h];
}

/** The tiles a problem shows on, when it shows on some tiles only (the same tiles whichever way it is treated): weeds,
    puddles, sick or flattened plants, striga, gullies and the rats' burrows. 0: it shows on the whole farm. */
export function problemTiles(h: TrialHazard, t: Pick<Trial, 'cycle'>, farm: number, day: number): number {
  const seed: Partial<Record<TrialHazard, [string, number]>> = {
    weeds: ['w', 7],
    flood: ['p', 5],
    virus: ['v', 5],
    wind: ['l', 7],
    striga: ['s', 6],
    erosion: ['e', 5],
    rodents: ['r', 4],
  };
  const k = seed[h];
  return k ? someTiles(`${k[0]}:${t.cycle}:${farm}:${day}`, k[1]) : 0;
}

/** The problem whose tiles a job works on, for needOf: the job's own problem. */
const JOB_PROBLEM: Partial<Record<string, TrialHazard>> = { weed: 'weeds', drain: 'flood', uproot: 'virus', prop: 'wind', pull: 'striga', trench: 'erosion', trap: 'rodents' };

/** What each job needs carried. Planting needs nothing: the farmer plants a row at a time with the button. */
export const JOB_CARRY: Partial<Record<string, Exclude<Carry, null>>> = {
  feed: 'fertilizer',
  setupFeed: 'fertilizer',
  water: 'water',
  spray: 'sprayer',
  // scheduled care (ROUTINE): weeding needs nothing carried
  borer: 'sprayer',
  topdress: 'fertilizer',
};

function hash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Some tiles of a farm, picked the same way every time (weeds and puddles grow there). */
export function someTiles(seed: string, count: number) {
  let mask = 0;
  let h = hash(seed);
  for (let n = 0; n < 60 && popcount(mask) < count; n++) {
    h = Math.imul(h ^ (h >>> 13), 0x5bd1e995) >>> 0;
    mask |= 1 << (h % TILES);
  }
  return mask;
}

export function popcount(m: number) {
  let n = 0;
  while (m) {
    m &= m - 1;
    n++;
  }
  return n;
}

/** The plots a job needs done. A farm with no fertilizer needs no fertilizer at planting; a farm with no sprayer is
    not sprayed. */
export function needOf(job: string, t: Pick<Trial, 'cycle' | 'plans' | 'plots'>, farm: number, day = 0) {
  const own = JOB_PROBLEM[job];
  if (own) return problemTiles(own, t, farm, day);
  if (job === 'goat' || job === 'birds') return 1;
  if (job === 'setupFeed' || job === 'spray') {
    const r = plotsOf(t, farm)[0];
    return (job === 'setupFeed' ? r.fert === 'none' : r.sprayer === 'none') ? 0 : FULL;
  }
  return FULL;
}

export const marksOf = (f: Field, cycle: number) => (f.cycle === cycle ? f.marks : {});
export const doneMask = (f: Field, cycle: number, farm: number, job: string) => marksOf(f, cycle)[`${farm}:${job}`] ?? 0;
export const isDone = (f: Field, t: Pick<Trial, 'cycle'>, farm: number, job: string, need = FULL) => (doneMask(f, t.cycle, farm, job) & need) === need;

/** Land prep with oxen or a tractor is hired, not walked. */
export const machinePrep = (p: Plan) => p.land === 'ox' || p.land === 'tractor';

/** The setup jobs of a farm, in order: prepare the land, sow, then fertilizer at planting (if the farm gets some). A
    farm that starts the cycle cleared (Farm 2's sukuma wiki in the first cycle: Trial.cleared) skips the clearing. */
export function setupJobs(t: Pick<Trial, 'cycle' | 'plans' | 'plots' | 'cleared'> & Partial<Pick<Trial, 'rest'>>, farm: number): string[] {
  // a resting farm (src/soil) is left to its grass or its cover crop: nothing to clear or sow
  if (isResting(t, farm)) return [];
  const jobs = t.cleared?.includes(farm) ? ['sow'] : ['prep', 'sow'];
  if (needOf('setupFeed', t, farm)) jobs.push('setupFeed');
  return jobs;
}

/** The first setup job a farm still needs, or null once it is planted. */
export function setupLeft(f: Field, t: Trial, farm: number): string | null {
  for (const job of setupJobs(t, farm)) if (!isDone(f, t, farm, job, needOf(job, t, farm))) return job;
  return null;
}

/** A spray treatment or follow-up has been done on this farm this cycle (its plots keep their sprayers after it). */
export function sprayDone(f: Field, t: Trial, farm: number): boolean {
  for (let day = 1; day <= CHECK_DAYS; day++) {
    const sprayed = jobOf(hazardFor(t, farm, day), t.checks[checkKey(farm, day)]?.treatment) === 'spray';
    if (sprayed && t.checks[checkKey(farm, day)]?.treated) return true;
    if (t.followUps?.some(u => u.farm === farm && u.day === day && u.job === 'spray' && u.done)) return true;
    if (doneMask(f, t.cycle, farm, `t${day}`) && sprayed) return true;
  }
  return routineDone(t, farm, 'borer');
}

/** Why a farm's input can no longer be changed (some of it is in the ground), or null. */
export function plotLocked(f: Field, t: Trial, farm: number, _set: number, kind: PlotKind): string | null {
  if (t.phase !== 'growing') return null;
  if (kind === 'seed' && doneMask(f, t.cycle, farm, 'sow')) return 'Sown';
  if (kind === 'fert' && doneMask(f, t.cycle, farm, 'setupFeed')) return 'Spread';
  if (kind === 'sprayer' && plotsOf(t, farm)[0].sprayer && sprayDone(f, t, farm)) return 'In use';
  return null;
}

/** A farm read right today whose fix has not been picked yet (the farm world asks for the fix before the work). */
export function fixLeft(t: Trial, farm: number, day: number): TrialHazard | null {
  if (day < 1 || day > CHECK_DAYS) return null;
  const rec = t.checks[checkKey(farm, day)];
  if (!rec?.right || rec.treated || rec.fix) return null;
  const h = hazardFor(t, farm, day);
  if (!TREAT_JOB[h] || !canTreat(h, t.plans[farm]) || !PRESCRIBE[h]) return null;
  return h;
}

/** The treatment a farm is waiting for today: read right, the fix picked, treatable, and not yet done by hand. */
export function treatLeft(f: Field, t: Trial, farm: number, day: number): { job: TreatJob; key: string; need: number; hazard: TrialHazard } | null {
  if (day < 1 || day > CHECK_DAYS) return null;
  const rec = t.checks[checkKey(farm, day)];
  if (!rec?.right || rec.treated) return null;
  const h = hazardFor(t, farm, day);
  const job = jobOf(h, rec.treatment);
  if (!job || !canTreat(h, t.plans[farm])) return null;
  if (PRESCRIBE[h] && !rec.fix) return null;
  // the problem's own tiles, whichever way it is treated (a herbicide is sprayed on the weeds only)
  const need = problemTiles(h, t, farm, day) || needOf(job, t, farm, day) || FULL;
  const key = `t${day}`;
  if (isDone(f, t, farm, key, need)) return null;
  return { job, key, need, hazard: h };
}

/** The follow-up care a farm is due today and has not done yet. Its work is marked under `f${day}`. */
export function followUpLeft(f: Field, t: Trial, farm: number, day: number): { job: TreatJob; key: string; need: number; hazard: TrialHazard; follow: FollowUp } | null {
  if (day < 1 || day > CHECK_DAYS) return null;
  const u = t.followUps?.find(x => x.farm === farm && x.day === day && !x.done);
  if (!u) return null;
  const job = u.job as TreatJob;
  const need = needOf(job, t, farm, 100 + day) || FULL;
  const key = `f${day}`;
  if (isDone(f, t, farm, key, need)) return null;
  return { job, key, need, hazard: u.hazard, follow: u };
}

/** The work by hand a farm is waiting for today: its treatment first, then its follow-up. */
export const careLeft = (f: Field, t: Trial, farm: number, day: number) => treatLeft(f, t, farm, day) ?? followUpLeft(f, t, farm, day);

/** The scheduled care a farm is due today and has not done yet (plots/data.ts ROUTINE), in calendar order: on
    either of its days, once the farm is planted. Its work is marked under the job's name, on all 20 plots. */
export function routineLeft(f: Field, t: Trial, farm: number, day: number): { job: RoutineJob; key: string; need: number }[] {
  if (!t.routine || day < 1 || day > CHECK_DAYS || setupLeft(f, t, farm)) return [];
  return ROUTINE_JOBS.filter(job => ROUTINE[job].from <= day && day <= ROUTINE[job].by && routineApplies(t, farm, job) && !routineDone(t, farm, job)).map(job => ({
    job,
    key: job,
    need: FULL,
  }));
}

export const treatCost = (h: TrialHazard) => DAMAGE[h].treat;
/** What a farm's treatment costs, the way the farmer chose to do it (care/treatments.ts). */
export function treatCostFor(t: Pick<Trial, 'checks'>, farm: number, day: number, h: TrialHazard): number {
  const way = treatmentOf(h, t.checks[checkKey(farm, day)]?.treatment);
  return Math.round(DAMAGE[h].treat * (way?.costX ?? 1));
}

/** Whether any job left today still uses what the farmer is carrying (if not, it is put down). */
export function carryNeeded(f: Field, t: Trial, day: number): boolean {
  if (!f.carry) return false;
  return t.plans.some((_, farm) => {
    const setup = setupLeft(f, t, farm);
    if (setup) return JOB_CARRY[setup] === f.carry;
    const tr = treatLeft(f, t, farm, day);
    const fu = followUpLeft(f, t, farm, day);
    if ((!!tr && JOB_CARRY[tr.job] === f.carry) || (!!fu && JOB_CARRY[fu.job] === f.carry)) return true;
    return routineLeft(f, t, farm, day).some(r => JOB_CARRY[r.job] === f.carry);
  });
}

/** What a spray job is against: a problem a check found, or stalk borer (scheduled care). */
export type SprayFor = TrialHazard | 'borer';

/** The spray jobs waiting today, by farm: what the safety kit and product questions at the shed are for. */
export function sprayJobs(f: Field, t: Trial, day: number): { farm: number; hazard: SprayFor }[] {
  const out: { farm: number; hazard: SprayFor }[] = [];
  t.plans.forEach((_, farm) => {
    if (setupLeft(f, t, farm)) return;
    const tr = treatLeft(f, t, farm, day);
    if (tr?.job === 'spray') out.push({ farm, hazard: tr.hazard });
    const fu = followUpLeft(f, t, farm, day);
    if (fu?.job === 'spray') out.push({ farm, hazard: fu.hazard });
    if (routineLeft(f, t, farm, day).some(r => r.job === 'borer')) out.push({ farm, hazard: 'borer' });
  });
  return out;
}

/** The day the farms are on, or 0 when no farms are growing. */
export const fieldDay = (t: Trial | null, today: number) => (t && t.phase === 'growing' ? currentDay(t, today) : 0);

export const harvestReady = (t: Trial | null, today: number) => fieldDay(t, today) > CHECK_DAYS;
export const allHarvested = (f: Field, t: Trial) => t.plans.every((_, i) => isResting(t, i) || isDone(f, t, i, 'harvest'));

/** What the farmer should do next, for the task card. */
export interface Task {
  title: string;
  /** a short line under the title */
  note?: string;
  /** what it pays or costs, shown with a coin */
  coins?: number;
  points?: number;
  icon: TaskIcon;
  /** where to walk to: a farm's plot, its sign, or a named place */
  target: { farm: number; at: 'plot' | 'sign' } | { place: Place };
}

export type Place = 'mission' | 'shed-seeds' | 'shed-fertilizer' | 'shed-sprayer' | 'pond' | 'hire' | 'market' | 'restaurant' | 'house' | 'pen' | 'coop' | 'power' | 'greenhouse' | 'storehouse' | 'storage' | 'forest' | 'planting' | 'fishpond';
export type TaskIcon = 'plan' | 'hoe' | 'seeds' | 'fertilizer' | 'check' | 'weed' | 'water' | 'spray' | 'drain' | 'goat' | 'birds' | 'tractor' | 'corn' | 'sleep' | 'wait' | 'results';

/** The task card's icon for each scheduled care job. */
export const ROUTINE_ICON: Record<RoutineJob, TaskIcon> = { weeding: 'weed', borer: 'spray', topdress: 'fertilizer' };

export const JOB_WORDS: Record<string, { title: string; icon: TaskIcon }> = {
  weed: { title: 'Cut the weeds on', icon: 'weed' },
  water: { title: 'Water', icon: 'water' },
  feed: { title: 'Top-dress', icon: 'fertilizer' },
  spray: { title: 'Spray', icon: 'spray' },
  drain: { title: 'Dig drains on', icon: 'drain' },
  goat: { title: 'Chase the goat off', icon: 'goat' },
  birds: { title: 'Scare the birds off', icon: 'birds' },
  uproot: { title: 'Pull the sick plants on', icon: 'weed' },
  prop: { title: 'Stand up the maize on', icon: 'hoe' },
  pull: { title: 'Pull the striga on', icon: 'weed' },
  trench: { title: 'Dig trenches on', icon: 'drain' },
  trap: { title: 'Set rat traps on', icon: 'hoe' },
  mulch: { title: 'Mulch', icon: 'weed' },
};

/** Points for a farm's scheduled care done. */
export const ROUTINE_POINTS = 40;

const PICK: Record<Exclude<Carry, null>, Place> = { seeds: 'shed-seeds', fertilizer: 'shed-fertilizer', water: 'pond', sprayer: 'shed-sprayer' };

function needCarry(f: Field, item: Exclude<Carry, null>, then: Task): Task {
  if (f.carry === item) return then;
  const words: Record<Exclude<Carry, null>, string> = { seeds: 'Get seeds', fertilizer: 'Get fertilizer', water: 'Fill the watering can', sprayer: 'Get the sprayer' };
  return { title: words[item], note: `Then: ${then.title}`, icon: item === 'sprayer' ? 'spray' : item, target: { place: PICK[item] } };
}

export function nextTask(f: Field, t: Trial | null, today: number, coins: number): Task {
  if (!t) return { title: 'Plan your farms', note: 'Grow maize two ways', icon: 'plan', target: { place: 'mission' } };
  if (t.phase === 'plan') return { title: 'Plan your farms', note: `Cycle ${t.cycle}`, icon: 'plan', target: { place: 'mission' } };
  if (t.phase === 'done') return { title: 'See the results', note: `Cycle ${t.cycle}`, icon: 'results', target: { place: 'mission' } };
  const day = currentDay(t, today);
  const name = (i: number) => `Farm ${i + 1}`;
  // planting comes first: every farm cleared, then every farm planted, then fed (fewer trips to the shed). A farm
  // that started the cycle cleared goes first at each stage (in the first cycle: plant the sukuma wiki, then the maize).
  const stageOf = (i: number) => ['prep', 'sow', 'setupFeed'].indexOf(setupLeft(f, t, i) ?? '');
  const waiting = t.plans.map((_, i) => i).filter(i => stageOf(i) >= 0);
  const first = Math.min(...waiting.map(stageOf));
  const ahead = (i: number) => (t.cleared?.includes(i) ? 0 : 1);
  for (const i of waiting.filter(i => stageOf(i) === first).sort((a, b) => ahead(a) - ahead(b) || a - b)) {
    const job = setupLeft(f, t, i)!;
    const crop = CROP_WORDS[cropOf(t, i)].name;
    if (job === 'prep') {
      if (machinePrep(t.plans[i]))
        return { title: t.plans[i].land === 'tractor' ? 'Hire the tractor' : 'Hire the oxen', note: `to plough ${name(i)}`, icon: 'tractor', target: { place: 'hire' } };
      const left = rowsLeft(FULL, doneMask(f, t.cycle, i, 'prep'));
      return { title: `Clear ${name(i)} for ${crop}`, note: `${left} of ${FARM_ROWS} rows left · press Clear on each row`, icon: 'hoe', target: { farm: i, at: 'plot' } };
    }
    if (job === 'sow') {
      const left = rowsLeft(FULL, doneMask(f, t.cycle, i, 'sow'));
      return { title: `Plant ${crop} on ${name(i)}`, note: `${left} of ${FARM_ROWS} rows left · press Plant on each row`, icon: 'seeds', target: { farm: i, at: 'plot' } };
    }
    return needCarry(f, 'fertilizer', { title: `Fertilize ${name(i)}`, note: 'At planting', icon: 'fertilizer', target: { farm: i, at: 'plot' } });
  }
  if (day > CHECK_DAYS) {
    const left = t.plans.findIndex((_, i) => !isResting(t, i) && !isDone(f, t, i, 'harvest'));
    if (left >= 0) return { title: `Harvest ${name(left)}`, note: CROP_WORDS[cropOf(t, left)].ready, icon: 'corn', target: { farm: left, at: 'plot' } };
    return { title: 'Collect Corn', note: 'Sell at the market', icon: 'corn', target: { place: 'market' } };
  }
  // a farm read right whose fix is still to be picked
  for (let i = 0; i < t.plans.length; i++) {
    if (fixLeft(t, i, day)) return { title: `Choose the fix for ${name(i)}`, note: 'At its sign', icon: 'check', target: { farm: i, at: 'sign' } };
  }
  // today's checks, and the work a right call asks for
  for (let i = 0; i < t.plans.length; i++) {
    const tr = treatLeft(f, t, i, day);
    if (tr) {
      const w = JOB_WORDS[tr.job];
      // bought at the fix screen: only the work is left
      const bought = t.checks[checkKey(i, day)]?.paid !== undefined;
      const cost = bought ? 0 : treatCostFor(t, i, day, tr.hazard);
      const then: Task = { title: `${w.title} ${name(i)}`, ...(bought ? { note: 'Bought · do the work' } : { coins: -cost }), icon: w.icon, target: { farm: i, at: 'plot' } };
      const item = JOB_CARRY[tr.job];
      if (item && coins >= cost) return needCarry(f, item, then);
      return then;
    }
  }
  // follow-up care due today (no coins: the work is what counts)
  for (let i = 0; i < t.plans.length; i++) {
    const fu = followUpLeft(f, t, i, day);
    if (fu) {
      const then: Task = { title: followUpTitle(fu.hazard, name(i)), note: 'Follow-up care', icon: JOB_WORDS[fu.job].icon, target: { farm: i, at: 'plot' } };
      const item = JOB_CARRY[fu.job];
      return item ? needCarry(f, item, then) : then;
    }
  }
  const unchecked = t.plans.findIndex((_, i) => !isResting(t, i) && !t.checks[checkKey(i, day)]);
  if (unchecked >= 0) return { title: `Check ${name(unchecked)}`, note: `Day ${day} of ${CHECK_DAYS}`, points: 100, icon: 'check', target: { farm: unchecked, at: 'sign' } };
  // scheduled care (weeding, the stalk-borer spray, the top-dress): what the farmer carries first, so one trip to
  // the shed does every farm
  const due = t.plans.flatMap((_, i) => routineLeft(f, t, i, day).map(r => ({ ...r, farm: i })));
  const r = due.find(x => JOB_CARRY[x.job] && JOB_CARRY[x.job] === f.carry) ?? due[0];
  if (r) {
    const last = ROUTINE[r.job].by === day;
    const then: Task = {
      title: `${ROUTINE[r.job].title} ${name(r.farm)}`,
      note: last ? `Last day: day ${day}` : `Day ${ROUTINE[r.job].from} or ${ROUTINE[r.job].by}`,
      points: ROUTINE_POINTS,
      icon: ROUTINE_ICON[r.job],
      target: { farm: r.farm, at: 'plot' },
    };
    const item = JOB_CARRY[r.job];
    return item ? needCarry(f, item, then) : then;
  }
  if (t.clock === 'fast') return { title: day >= CHECK_DAYS ? 'Sleep till harvest' : `Sleep till day ${day + 1}`, note: 'Every farm is checked', icon: 'sleep', target: { place: 'house' } };
  return { title: 'Come back tomorrow', note: `Day ${day + 1} starts tomorrow`, icon: 'wait', target: { place: 'mission' } };
}
