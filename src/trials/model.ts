/* The six farms: one crop on up to six farms, each grown to a different plan, then compared at harvest.

   This file is the whole model and has no pictures or screens, so the saved game can use it. Every number that
   teaches something (what each choice costs, how much yield it gives, which problems it invites, how much a
   problem costs when it is caught or missed) is in the tables below, so an agronomist can review and tune them
   without touching any code. The numbers are illustrative until that review is done. */

import { isOpen, lockBlock, type UnlockHost } from '../unlock/model';
import { FARM_SCALE } from '../farmSize';
import {
  FERTS,
  MISFIT_COST,
  PLOT_SHARE,
  ROUTINE,
  ROUTINE_JOBS,
  SEEDS,
  STALK_BORER,
  WEEDS_MISSED,
  TRACTOR_LAND_FACTOR,
  TRACTOR_PLOT,
  defaultPlots,
  fertOf,
  legacyPlots,
  plotCost,
  INPUT_SETS,
  prepNeed,
  seedOf,
  sprayerOf,
  toolFit,
  toolName,
  type FertId,
  type PlotJob,
  type PlotRecord,
  type RoutineJob,
  type SeedId,
} from '../plots/data';
import type { ImplId } from '../tractor/data';
import { money } from '../money';
import { RISK, riskShare } from '../risk/config';
import { treatmentOf } from '../care/treatments';
import type { RowStrategy } from '../strategy/data';
import { hasStrategies, rowResults, strategyCost, type RowResult } from '../strategy/model';
import { REST, soilFactor, type RestKind } from '../soil/model';
import { greens, place } from '../region/model';

/* ---------------- the plan ---------------- */

export type StepKey = 'land' | 'seed' | 'date' | 'fert' | 'pest' | 'water' | 'harvest';

export interface Plan {
  land: 'slash' | 'hoe' | 'ox' | 'tractor' | 'mulch';
  /** each plot's own seed is in Trial.plots; this one only sets the farm's odds (new plans keep 'certified') */
  seed: SeedId;
  date: 'early' | 'rains' | 'late';
  /** each plot's own fertilizer is in Trial.plots; this one only sets the farm's odds (new plans keep 'basal') */
  fert: FertId;
  pest: 'none' | 'scout' | 'spray';
  /** litres per m² per week on top of the rain */
  water: 0 | 10 | 20 | 30 | 40 | 50;
  harvest: 'early' | 'ready' | 'late';
}

export interface PlanOption {
  id: string;
  /** a few words: fits a cell of the plan table */
  label: string;
  /** what the farmer actually does; says nothing about how well it works */
  does: string;
  /** coins for one farm */
  cost: number;
  /** yield multiplier (water's depends on the rain, see waterFactor) */
  factor: number;
}

export interface PlanStep {
  key: StepKey;
  /** the farming step it belongs to (the six steps of the season) */
  label: string;
  options: PlanOption[];
}

/** A plan option; its cost is given for the base farm size and paid for the farm's real size (src/farmSize.ts). */
const o = (id: string, label: string, does: string, cost: number, factor: number): PlanOption => ({ id, label, does, cost: Math.round(cost * FARM_SCALE), factor });

/** Coins per L/m² per week of watering, for one farm over the whole cycle. */
export const WATER_COST_PER_L = 4;
export const WATER_LEVELS = [0, 10, 20, 30, 40, 50] as const;

export const PLAN_STEPS: PlanStep[] = [
  {
    key: 'land',
    label: 'Land prep',
    options: [
      o('slash', 'Slash and clear', 'Cut and clear the bush and weeds. No digging.', 40, 0.85),
      o('hoe', 'Hand hoe', 'Dig the whole farm with a hoe.', 80, 0.95),
      o('ox', 'Ox plough', 'Hire oxen to plough the farm.', 120, 1),
      o('tractor', 'Tractor hire', 'Plough and harrow by tractor. Fastest and deepest.', 180, 1.03),
      o('mulch', 'Mulch, no dig', 'Dig only planting holes; cover the ground with dry grass.', 110, 1),
    ],
  },
  {
    key: 'seed',
    label: 'Planting',
    // chosen for each plot (plots/data.ts SEEDS)
    options: SEEDS.map(x => o(x.id, x.label, x.does, x.cost, x.factor.normal)),
  },
  {
    key: 'date',
    label: 'Planting date',
    options: [
      o('early', 'Before the rains', 'Plant two weeks before the rains.', 0, 0.8),
      o('rains', 'With the rains', 'Plant after the first soaking rain.', 0, 1),
      o('late', '3 weeks late', 'Plant three weeks after the rains start.', 0, 0.78),
    ],
  },
  {
    key: 'fert',
    label: 'Fertilizer',
    // chosen for each plot (plots/data.ts FERTS)
    options: FERTS.map(x => o(x.id, x.label, x.does, x.cost, x.factor)),
  },
  {
    key: 'pest',
    label: 'Pest control',
    options: [
      o('none', 'None', 'Leave the crop to itself.', 0, 1),
      o('scout', 'Check and treat', 'Treat pests or disease when you find them.', 30, 1),
      o('spray', 'Spray every week', 'Spray insecticide weekly, pests or not.', 300, 1),
    ],
  },
  {
    key: 'water',
    label: 'Water',
    options: WATER_LEVELS.map(l => o(String(l), l === 0 ? 'Rain only' : `${l} L a week`, l === 0 ? 'No watering: the crop gets the rain only.' : `${l} L per m² a week, plus rain.`, l * WATER_COST_PER_L, 1)),
  },
  {
    key: 'harvest',
    label: 'Harvest',
    options: [
      o('early', 'Early', 'Pick the cobs while the husks are still green.', 0, 0.82),
      o('ready', 'When ready', 'Pick when husks are dry and grain is hard.', 0, 1),
      o('late', '2 weeks late', 'Leave dry cobs standing two more weeks.', 0, 0.88),
    ],
  },
];

/** The steps planned for a whole farm. Seed and fertilizer are chosen on its inputs board instead. */
export const FARM_STEP_KEYS: StepKey[] = ['land', 'date', 'pest', 'water', 'harvest'];
export const FARM_STEPS = PLAN_STEPS.filter(s => FARM_STEP_KEYS.includes(s.key));

export const stepOf = (key: StepKey) => PLAN_STEPS.find(s => s.key === key)!;
export const optionOf = (key: StepKey, plan: Plan) => stepOf(key).options.find(x => x.id === String(plan[key]))!;
/** A choice's words inside a sentence: only the first letter lowered, so units like L stay as they are. */
export const lower = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);
export const setChoice = (plan: Plan, key: StepKey, id: string): Plan => ({ ...plan, [key]: key === 'water' ? Number(id) : id }) as Plan;

/** A common way to grow maize, used for Farm 1 in the first, guided cycle. */
export const COMMON_PLAN: Plan = { land: 'hoe', seed: 'certified', date: 'rains', fert: 'basal', pest: 'none', water: 0, harvest: 'ready' };

/** What a farm's farm-wide steps cost (its plots' seed and fertilizer are on top: see farmCost). */
export const planCost = (p: Plan) => FARM_STEPS.reduce((n, s) => n + optionOf(s.key, p).cost, 0);
export const samePlan = (a: Plan, b: Plan) => FARM_STEPS.every(s => String(a[s.key]) === String(b[s.key]));
export const differences = (a: Plan, b: Plan) => FARM_STEPS.filter(s => String(a[s.key]) !== String(b[s.key])).map(s => s.key);

/** A farm's plan for odds and recipes: seed and fertilizer live on its plots, so they are kept neutral here. */
export const farmPlan = (p: Plan): Plan => ({ ...p, seed: 'certified', fert: 'basal' });

/* ---------------- a farm's inputs ---------------- */

/** A farm's input set: one seed, fertilizer and sprayer for all its 20 plots. Saves from before plots follow the farm
    plan; saves from when a farm had four input plots (A to D) keep the first one's. */
export const plotsOf = (t: Pick<Trial, 'plots' | 'plans'>, farm: number): PlotRecord[] => (t.plots?.[farm] ?? legacyPlots(t.plans[farm].seed, t.plans[farm].fert)).slice(0, INPUT_SETS);

/** Seed and fertilizer for a farm. */
export const plotsCost = (rows: PlotRecord[]) => rows.reduce((n, r) => n + plotCost('seed', r.seed) + plotCost('fert', r.fert), 0);
/** How a farm rests this cycle (src/soil), or null when it is planted. */
export const restOf = (t: Partial<Pick<Trial, 'rest'>>, farm: number): RestKind | null => t.rest?.[farm] ?? null;
export const isResting = (t: Partial<Pick<Trial, 'rest'>>, farm: number) => !!restOf(t, farm);
/** The farms planted this cycle (not resting). */
export const plantedFarms = (t: Pick<Trial, 'plans'> & Partial<Pick<Trial, 'rest'>>) => t.plans.map((_, i) => i).filter(i => !isResting(t, i));

/** Everything a farm costs to plant: its farm-wide steps and its plots' seed and fertilizer. A resting farm costs its
    cover seed, or nothing. */
export const farmCost = (t: Pick<Trial, 'plots' | 'plans'> & Partial<Pick<Trial, 'strategies' | 'forecast' | 'rest'>>, farm: number) => {
  const rest = restOf(t, farm);
  if (rest) return REST[rest].cost;
  return planCost(t.plans[farm]) + plotsCost(plotsOf(t, farm)) + (t.strategies?.[farm] ? strategyCost({ plans: t.plans, forecast: t.forecast ?? 'normal', strategies: t.strategies }, farm) : 0);
};
export const trialCost = (t: Pick<Trial, 'plots' | 'plans'> & Partial<Pick<Trial, 'strategies' | 'forecast' | 'rest'>>) => t.plans.reduce((n, _, i) => n + farmCost(t, i), 0);

/* ---------------- the season's rain ---------------- */

export type Forecast = 'dry' | 'normal' | 'wet';
/** L/m² of rain a week, and how the forecast reads */
export const FORECASTS: Record<Forecast, { rain: number; label: string }> = {
  dry: { rain: 8, label: 'A dry season: about 8 L/m² of rain a week' },
  normal: { rain: 15, label: 'Normal rains: about 15 L/m² of rain a week' },
  wet: { rain: 28, label: 'A wet season: about 28 L/m² of rain a week' },
};
/** What maize needs, rain and watering together, in L/m² a week. */
export const WATER_NEED = 35;
/** Above this much water a week the soil stays waterlogged. */
export const WATER_TOO_MUCH = 50;

export const waterTotal = (p: Plan, f: Forecast) => p.water + FORECASTS[f].rain;
export const waterFactor = (p: Plan, f: Forecast) => Math.max(0.5, Math.min(1, 1 - 0.012 * Math.abs(waterTotal(p, f) - WATER_NEED)));

/** The yield multiplier of one step of a plan. */
export const stepFactor = (key: StepKey, p: Plan, f: Forecast) => (key === 'water' ? waterFactor(p, f) : optionOf(key, p).factor);

/* ---------------- what can go wrong ---------------- */

/** The problems a maize farm can meet in this model (the same ids as the field checks). */
export type TrialHazard =
  | 'healthy'
  | 'drought'
  | 'flood'
  | 'nitrogen'
  | 'armyworm'
  /** sukuma wiki's pest where maize has armyworm (cropHazard) */
  | 'aphids'
  | 'disease'
  | 'weeds'
  | 'livestock'
  | 'wildlife'
  | 'hail'
  /** maize lethal necrosis: a virus spread by insects and saved seed (from the second cycle: NEW_HAZARDS) */
  | 'virus'
  /** strong wind flattens the stalks (lodging) */
  | 'wind'
  /** striga (witchweed): a parasitic weed that feeds on the maize roots */
  | 'striga'
  /** heavy rain washes the topsoil off, gullies form and roots are bared */
  | 'erosion'
  /** rats and mole rats dig up seed and gnaw the roots and the cobs */
  | 'rodents'
  | 'plantEarly'
  | 'plantLate'
  | 'harvestEarly'
  | 'harvestLate';

export type TrialStage = 'young' | 'grow' | 'harvest';

/** A cycle has six days of checks: two of seedlings, two of growing, two at harvest time. Harvest follows. */
export const CHECK_DAYS = 6;
export const stageOfDay = (day: number): TrialStage => (day <= 2 ? 'young' : day <= 4 ? 'grow' : 'harvest');

/** How likely each problem is on a day, before the plan changes it. Only problems the field checks can show at that stage. */
const BASE: Record<TrialStage, Partial<Record<TrialHazard, number>>> = {
  young: { healthy: 3, flood: 0.05, weeds: 0.1, livestock: 0.12 },
  grow: { healthy: 3, drought: 0.1, flood: 0.05, nitrogen: 0.05, armyworm: 0.9, disease: 0.35, weeds: 0.1, livestock: 0.12, hail: 0.08 },
  harvest: { healthy: 3, flood: 0.05, disease: 0.25, livestock: 0.12, wildlife: 0.25, hail: 0.08 },
};

/** The problems added after the first release (wind, a virus, striga, erosion, rats). They come from a second roll
    that only replaces a day the main draw left healthy, so every problem the older odds gave still shows where it
    did, and never in the first, guided planting: the farmer meets them once they know the basics. Odds per stage: */
export const NEW_HAZARDS = ['virus', 'wind', 'striga', 'erosion', 'rodents'] as const;
const EXTRA: Record<TrialStage, Partial<Record<TrialHazard, number>>> = {
  young: { rodents: 0.09, erosion: 0.06, striga: 0.03 },
  grow: { virus: 0.05, wind: 0.07, striga: 0.07, erosion: 0.05, rodents: 0.03 },
  harvest: { virus: 0.03, wind: 0.08, rodents: 0.06 },
};

/** How likely each of the newer problems is on a healthy day, after the farm's plan and the season's rain. */
export function extraWeightsFor(p: Plan, f: Forecast, day: number): Partial<Record<TrialHazard, number>> {
  const w: Partial<Record<TrialHazard, number>> = { ...EXTRA[stageOfDay(day)] };
  const add = (h: TrialHazard, n: number) => {
    if (w[h] !== undefined) w[h] = Math.max(0, (w[h] ?? 0) + n);
  };
  // close planting and saved seed carry the virus; wet seasons carry the soil away; striga loves hungry soil;
  // slashed bush round a farm hides the rats; dense, tall maize falls over in the wind
  add('virus', (p.seed === 'dense' ? 0.03 : 0) + (p.pest === 'none' ? 0.02 : 0));
  add('erosion', (f === 'wet' ? 0.06 : 0) + (p.land === 'mulch' ? -0.04 : p.land === 'slash' || p.land === 'tractor' ? 0.02 : 0));
  add('striga', p.fert === 'none' ? 0.06 : p.fert === 'manure' ? 0.02 : 0);
  add('rodents', p.land === 'slash' ? 0.04 : 0);
  add('wind', (p.seed === 'dense' ? 0.04 : 0) + (p.harvest === 'late' ? 0.04 : 0));
  return w;
}

const LAND_WEEDS: Record<Plan['land'], number> = { slash: 1.2, hoe: 0.6, ox: 0.5, tractor: 0.5, mulch: 0.2 };
const FERT_HUNGER: Record<Plan['fert'], number> = { none: 2, manure: 0.8, basal: 1, basalTop: 0.1, double: 0.1 };

/** How likely each problem is on a given day of a farm, after its plan and the season's rain. */
export function weightsFor(p: Plan, f: Forecast, day: number): Partial<Record<TrialHazard, number>> {
  const stage = stageOfDay(day);
  const w: Partial<Record<TrialHazard, number>> = { ...BASE[stage] };
  const add = (h: TrialHazard, n: number) => {
    if (w[h] !== undefined) w[h] = Math.max(0, (w[h] ?? 0) + n);
  };
  const total = waterTotal(p, f);
  add('drought', Math.max(0, WATER_NEED - total) * 0.08);
  add('flood', Math.max(0, total - WATER_TOO_MUCH) * 0.1);
  add('weeds', LAND_WEEDS[p.land]);
  add('nitrogen', FERT_HUNGER[p.fert] - (p.seed === 'intercrop' ? 0.3 : 0) + (p.seed === 'dense' ? 0.4 : 0));
  if (p.pest === 'spray') w.armyworm = 0;
  add('disease', (p.seed === 'dense' ? 0.4 : 0) + (f === 'wet' ? 0.3 : 0));
  add('wildlife', p.harvest === 'late' ? 0.9 : 0);
  return w;
}

/** What a problem costs. `missed`: share of the yield lost when it is not caught that day. `caught`: lost when it is
    read right and treated. `treat`: coins the treatment costs. Weather can't be treated, only recovered from. */
const DAMAGE_BASE: Record<TrialHazard, { missed: number; caught: number; treat: number; fix: string }> = {
  healthy: { missed: 0, caught: 0, treat: 0, fix: '' },
  drought: { missed: 0.13, caught: 0.04, treat: 40, fix: 'Emergency watering' },
  flood: { missed: 0.1, caught: 0.04, treat: 30, fix: 'A drain dug' },
  nitrogen: { missed: 0.1, caught: 0.03, treat: 60, fix: 'A top-dress' },
  armyworm: { missed: 0.2, caught: 0.03, treat: 50, fix: 'The funnels treated' },
  aphids: { missed: 0.2, caught: 0.03, treat: 50, fix: 'The undersides of the leaves sprayed' },
  disease: { missed: 0.14, caught: 0.04, treat: 50, fix: 'The worst leaves removed and the crop sprayed' },
  weeds: { missed: 0.1, caught: 0.02, treat: 30, fix: 'Weeded' },
  livestock: { missed: 0.15, caught: 0.04, treat: 40, fix: 'The animals driven out and the fence mended' },
  wildlife: { missed: 0.12, caught: 0.04, treat: 30, fix: 'Birds scared off and the cobs guarded' },
  hail: { missed: 0.08, caught: 0.06, treat: 0, fix: '' },
  virus: { missed: 0.18, caught: 0.06, treat: 25, fix: 'The sick plants pulled out and burnt' },
  wind: { missed: 0.12, caught: 0.05, treat: 25, fix: 'The flattened stalks stood up and earthed up' },
  striga: { missed: 0.15, caught: 0.05, treat: 25, fix: 'The striga pulled before it seeded' },
  erosion: { missed: 0.1, caught: 0.03, treat: 35, fix: 'Trenches dug across the slope' },
  rodents: { missed: 0.12, caught: 0.03, treat: 30, fix: 'Traps set on the runs and the bush cleared' },
  // timing problems come from the plan itself: their cost is already in the yield
  plantEarly: { missed: 0, caught: 0, treat: 0, fix: '' },
  plantLate: { missed: 0, caught: 0, treat: 0, fix: '' },
  harvestEarly: { missed: 0, caught: 0, treat: 0, fix: '' },
  harvestLate: { missed: 0, caught: 0, treat: 0, fix: '' },
};
/** Treatments are paid for the whole farm: their base cost times the farm's size (src/farmSize.ts). */
export const DAMAGE: Record<TrialHazard, { missed: number; caught: number; treat: number; fix: string }> = Object.fromEntries(
  Object.entries(DAMAGE_BASE).map(([h, d]) => [h, { ...d, treat: Math.round(d.treat * FARM_SCALE) }]),
) as typeof DAMAGE_BASE;

/** Pests and disease are only treated on a farm whose plan includes pest control. */
export const PEST_HAZARDS: TrialHazard[] = ['armyworm', 'aphids', 'disease'];
export const canTreat = (h: TrialHazard, p: Plan) => DAMAGE[h].treat > 0 && !(PEST_HAZARDS.includes(h) && p.pest === 'none');

/* ---------------- from Wakala Agent: numbers waiting for the agronomist ---------------- */

/** Coins a wrong fix costs in the farm world (the player is told why it was wrong and picks again). The same as the
    right treatment costs: the money is spent, the problem stays. */
export const WRONG_FIX_COST: Partial<Record<TrialHazard, number>> = Object.fromEntries(
  (Object.keys(DAMAGE) as TrialHazard[]).filter(h => DAMAGE[h].treat > 0).map(h => [h, DAMAGE[h].treat]),
);

/** Off until the agronomist has reviewed the numbers below (Gate A). While off, how well the tractor ploughed and
    whether follow-up care was done are shown to the player and saved, but they change no bags at harvest. */
export const WAKALA_YIELD_EFFECTS = false;

/** Proposed, behind WAKALA_YIELD_EFFECTS: a tractor-hire farm's land-prep factor is multiplied by
    base + span × Q, where Q (0 to 1) is how well the before-planting drive did the job. Q = 1 keeps the plan's
    factor; Q = 0 (the wrong implement, or nothing done) takes 12% off it. */
export const TRACTOR_Q_FACTOR = { base: 0.88, span: 0.12 };

/** Proposed, behind WAKALA_YIELD_EFFECTS: a missed follow-up brings the problem back the next day. With the flag
    on, that returned problem costs harvest like any other (DAMAGE), unless it is read right and treated again. */
export const MISSED_FOLLOW_UP_RETURNS = true;

/* ---------------- one cycle ---------------- */

export interface CheckRecord {
  right: boolean;
  tries: number;
  /** treated after a right call (and coins paid) */
  treated: boolean;
  /** farm world: the id of the right fix, once the player has picked it (care/data.ts PRESCRIBE) */
  fix?: string;
  /** farm world: how many wrong fixes were picked before the right one */
  wrongFixes?: number;
  /** how the fix is done (care/treatments.ts); missing: the standard way */
  treatment?: string;
  /** farm world: coins paid for that way at the fix screen (bought before the work, which then costs nothing more);
      missing: paid when the work by hand is finished */
  paid?: number;
}

/** Care that has to be done again a day or two after a treatment (care/data.ts FOLLOW_UP). */
export interface FollowUp {
  farm: number;
  /** the check day it is due on */
  day: number;
  /** the work by hand (a TreatJob in world/field.ts: water, spray, weed, feed…) */
  job: string;
  /** the problem it follows up */
  hazard: TrialHazard;
  done: boolean;
  /** the day ended with it undone (logged once) */
  missed?: boolean;
}

/** The best before-planting tractor drive on a farm this cycle. */
export interface TractorRecord {
  stars: number;
  score: number;
  /** 0 to 1: how much of the field got the right work */
  Q: number;
  tries: number;
}

/** One plot's harvest. */
export interface PlotResult {
  bags: number;
  beans: number;
  quality: number;
  income: number;
  /** what the plot's own inputs did to its yield (1 = no change) */
  /** what the plot's own inputs did to its yield (1 = no change); care: weeding missed (cycles with scheduled care) */
  factors: { land: number; seed: number; fert: number; tools: number; care?: number };
  /** share of the plot's yield lost to problems */
  lost: number;
  inputs: PlotRecord;
}

export interface FarmResult {
  bags: number;
  beans: number;
  quality: number;
  income: number;
  costs: number;
  profit: number;
  /** what each step's choice did to the yield */
  factors: Record<StepKey, number>;
  /** share of the yield lost to problems, in total */
  lost: number;
  /** problems that cost yield, worst first */
  problems: { hazard: TrialHazard; day: number; caught: boolean; loss: number }[];
  /** the farm's input set (one; four, A to D, in results saved before plots became tiles; missing before plots) */
  plots?: PlotResult[];
  /** the scheduled care the farm was due, done or missed, and the share of its harvest each miss cost (missing in
      cycles without scheduled care) */
  care?: { job: RoutineJob; done: boolean; loss: number }[];
  /** what the plots' own inputs did to the farm's yield, together (1 = as planned) */
  plotFactor?: number;
  /** the farm's four rows side by side, when their strategies differ from the plan */
  rows?: RowResult[];
  /** the farm rested this cycle (src/soil): no harvest, its cover seed its only cost */
  rested?: RestKind;
  /** what the farm's soil did to its harvest (1 = as planned; missing before soil) */
  soilFactor?: number;
}

export interface Trial {
  cycle: number;
  /** the first cycle: two farms (maize on Farm 1, sukuma wiki on Farm 2), a fast clock and a guide */
  guided: boolean;
  forecast: Forecast;
  plans: Plan[];
  phase: 'plan' | 'growing' | 'done';
  /** fast: the next day starts once every farm is checked; daily: one day per real day */
  clock: 'fast' | 'daily';
  /** the real day (dayNumber) the farms were planted */
  planted: number | null;
  /** the day being played, on the fast clock */
  day: number;
  /** by `${farm}:${day}`, farm counted from 0 */
  checks: Record<string, CheckRecord>;
  /** coins spent on treatments, by farm */
  treatments: number[];
  results: FarmResult[] | null;
  /** farm world: care due again after a treatment (missing in saves from before it existed) */
  followUps?: FollowUp[];
  /** farm world: the best tractor drive on each tractor-hire farm, by farm index */
  tractor?: Record<string, TractorRecord>;
  /** each farm's inputs: seed, fertilizer, sprayer, tractor and tools, one set for all its 20 plots (missing in saves
      from before plots) */
  plots?: PlotRecord[][];
  /** each farm's crop (missing: maize). The first cycle grows maize on Farm 1 and sukuma wiki on Farm 2. */
  crops?: TrialCrop[];
  /** farms that start the cycle already cleared, ready to plant (Farm 2's sukuma wiki in the first cycle) */
  cleared?: number[];
  /** coins spent on tractor fuel, by farm */
  fuel?: number[];
  /** farm world, from the second cycle: the scheduled care done (weeding, the stalk-borer spray, the CAN top-dress:
      plots/data.ts ROUTINE), as `${farm}:${job}`. Missing: this cycle has no scheduled care (the guided first cycle,
      farms planted from the six farms screen, and saves from before it). */
  routine?: string[];
  /** the share of the plans' irrigation the shared catchment delivered so far (src/water; missing: all of it) */
  delivered?: number;
  /** each farm's four rows of plots: the strategy each row runs (src/strategy; missing: as the farm plan) */
  strategies?: RowStrategy[][];
  /** farms resting this cycle instead of planted, and how (src/soil): null or missing is planted */
  rest?: (RestKind | null)[];
  /** each farm's soil health when the cycle was planted (src/soil; missing in saves from before soil: no effect) */
  soil?: number[];
}

/** The crops a farm can grow in this model. Sukuma wiki and the starter crops use maize's numbers for yield and price
    until an agronomist sets their own (docs: README, The first planting period). */
export type TrialCrop = 'maize' | 'kale' | 'beans' | 'spinach' | 'cabbage' | 'yam';
export const cropOf = (t: Pick<Trial, 'crops'>, farm: number): TrialCrop => t.crops?.[farm] ?? 'maize';
export const CROP_WORDS: Record<TrialCrop, { name: string; produce: string; ready: string }> = {
  maize: { name: 'maize', produce: 'cobs', ready: 'The cobs are dry' },
  // the leafy green's name is the player's country's (src/region): sukuma wiki in Kenya, gomen in Ethiopia…
  kale: {
    get name() {
      return greens();
    },
    produce: 'leaves',
    ready: 'The leaves are broad and soft',
  },
  // cowpeas in West Africa (src/region)
  beans: {
    get name() {
      return place().starterLines.beans?.label?.toLowerCase() ?? 'beans';
    },
    produce: 'pods',
    ready: 'The pods are dry and rattle',
  },
  spinach: { name: 'spinach', produce: 'leaves', ready: 'The leaves are big and glossy' },
  cabbage: { name: 'cabbage', produce: 'heads', ready: 'The heads are firm' },
  yam: { name: 'yam', produce: 'tubers', ready: 'The vines have yellowed: the tubers are ready' },
};

/** The starter plant a new farmer picks on walking into the farm (World.tsx StarterPicker): it grows on Farm 1 in the
    first planting period, beside the sukuma wiki on Farm 2. */
export type StarterCrop = 'maize' | 'beans' | 'spinach' | 'cabbage' | 'yam';
export const STARTERS: { id: StarterCrop; label: string; line: string; weeks: string }[] = [
  { id: 'maize', label: 'Maize', line: 'The staple: dry cobs store well and sell all year.', weeks: 'about 4 months' },
  { id: 'beans', label: 'Beans', line: 'Quick and cheap, and they feed the soil with nitrogen.', weeks: 'about 3 months' },
  { id: 'spinach', label: 'Spinach', line: 'Leaves to pick every week, for the market or the kitchen.', weeks: 'picked from 6 weeks' },
  { id: 'cabbage', label: 'Cabbage', line: 'Firm heads that town buyers ask for.', weeks: 'about 3 months' },
  { id: 'yam', label: 'Yam', line: 'A climbing vine with big tubers that keep for months.', weeks: 'about 8 months' },
];
export const isStarter = (c: unknown): c is StarterCrop => STARTERS.some(x => x.id === c);
/** The starter plants offered where the player farms (src/region), in that place's order and words: West Africa puts
    yam first and calls beans cowpeas; North America and the other regions leave yam out. */
export const startersHere = () =>
  place().starters.map(id => {
    const c = STARTERS.find(x => x.id === id)!;
    return { ...c, ...place().starterLines[id] };
  });

/** A problem as a crop shows it: the other crops get aphids where maize gets armyworm, and have no birds at the cobs
    and no planting or harvest dates in their plan. */
export function cropHazard(h: TrialHazard, crop: TrialCrop): TrialHazard {
  if (crop === 'maize') return h;
  if (h === 'armyworm') return 'aphids';
  // the virus, striga and lodging are problems of maize (and other cereals): the other crops do not get them
  if (h === 'virus' || h === 'striga' || h === 'wind') return 'healthy';
  if (h === 'wildlife' || h === 'plantEarly' || h === 'plantLate' || h === 'harvestEarly' || h === 'harvestLate') return 'healthy';
  return h;
}

export interface TrialSummary {
  cycle: number;
  farms: number;
  best: number;
  bags: number[];
  profit: number[];
}

/** 90 kg bags of maize from one farm when everything goes right: 6 from a sixth of an acre, so 144 from 4 acres (36 an acre). */
export const POTENTIAL_BAGS = 6 * FARM_SCALE;
export const BEANS_BAGS = 0.8 * FARM_SCALE;
export const BEANS_PRICE = 350;
export const PRICE_BY_QUALITY = [0, 220, 260, 300, 340, 360];
export const farmName = (i: number) => `Farm ${i + 1}`;
export const checkKey = (farm: number, day: number) => `${farm}:${day}`;

/** Which day of checks the cycle is on: 1 to 6, or 7 once every day has passed and the farms are ready to harvest. */
export function currentDay(t: Trial, today: number): number {
  if (t.phase !== 'growing') return 0;
  if (t.clock === 'fast' || t.planted === null) return Math.min(CHECK_DAYS + 1, Math.max(1, t.day));
  return Math.min(CHECK_DAYS + 1, Math.max(1, today - t.planted + 1));
}

function hash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

function rand01(seed: string) {
  let a = hash(seed) | 0;
  a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** A follow-up due the day before that was not done: its problem is back on this farm today. */
export function returnedProblem(t: Pick<Trial, 'followUps'>, farm: number, day: number): FollowUp | null {
  return t.followUps?.find(u => u.farm === farm && u.day === day - 1 && !u.done) ?? null;
}

/** What a farm shows on a day of the cycle: what its plan and luck drew (baseHazard), unless follow-up care was
    missed the day before, which brings that problem back, or a problem was left unresolved the day before, which
    stays on the farm (src/risk/config.ts: RISK.carryOver). */
export function hazardFor(t: Pick<Trial, 'cycle' | 'forecast' | 'plans' | 'guided' | 'followUps' | 'crops'> & Partial<Pick<Trial, 'checks' | 'rest'>>, farm: number, day: number): TrialHazard {
  return shownOn(t, farm, day).hazard;
}

/** A problem on a farm: what it is, and the day it first showed (earlier than today when it was carried over). */
export interface Episode {
  hazard: TrialHazard;
  start: number;
}

/** A problem left unresolved stays on the farm the next day if it is one the farm can deal with: treatable on its
    plan, or hail (dealt with by reading it right). Timing problems and pests on a farm with no pest control do not. */
export const carriesOver = (h: TrialHazard, p: Plan) => DAMAGE[h].missed > 0 && (canTreat(h, p) || h === 'hail');

/** The problem shown on a farm on a day was dealt with that day: read right, and the fix done by hand (or, for what
    can't be treated, read right). */
export function resolvedOn(t: Partial<Pick<Trial, 'checks'>> & Pick<Trial, 'plans'>, farm: number, day: number, h: TrialHazard): boolean {
  const rec = t.checks?.[checkKey(farm, day)];
  return !!rec?.right && (rec.treated || !canTreat(h, t.plans[farm]));
}

/** The problem a farm shows on a day, and the day it first showed. */
export function shownOn(t: Pick<Trial, 'cycle' | 'forecast' | 'plans' | 'guided' | 'followUps' | 'crops'> & Partial<Pick<Trial, 'checks' | 'rest'>>, farm: number, day: number): Episode {
  // a resting farm has no crop to go wrong
  if (isResting(t, farm)) return { hazard: 'healthy', start: day };
  let ep: Episode | null = null;
  for (let d = Math.min(1, day); d <= day; d++) {
    const back = returnedProblem(t, farm, d);
    const prev: Episode | null = ep;
    // left unresolved yesterday: it is still there today
    const stays = !!prev && RISK.carryOver && !!t.checks && d > 1 && carriesOver(prev.hazard, t.plans[farm]) && !resolvedOn(t, farm, d - 1, prev.hazard);
    if (back) ep = { hazard: back.hazard, start: d };
    else if (!stays) ep = { hazard: baseHazard(t, farm, d), start: d };
  }
  return ep ?? { hazard: baseHazard(t, farm, day), start: day };
}

/** What a farm shows on a day of the cycle. The plan's timing shows on fixed days; the rest is drawn from its odds. */
export function baseHazard(t: Pick<Trial, 'cycle' | 'forecast' | 'plans' | 'guided' | 'crops'>, farm: number, day: number): TrialHazard {
  return cropHazard(planHazard(t, farm, day), cropOf(t, farm));
}

function planHazard(t: Pick<Trial, 'cycle' | 'forecast' | 'plans' | 'guided'>, farm: number, day: number): TrialHazard {
  const p = t.plans[farm];
  if (day === 1 && p.date === 'early') return 'plantEarly';
  if (day === 3 && p.date === 'late') return 'plantLate';
  if (day === CHECK_DAYS && p.harvest === 'early') return 'harvestEarly';
  if (day === CHECK_DAYS && p.harvest === 'late') return 'harvestLate';
  const w = weightsFor(p, t.forecast, day);
  const list = (Object.entries(w) as [TrialHazard, number][]).filter(([, n]) => n > 0);
  const total = list.reduce((n, [, x]) => n + x, 0);
  // In the guided cycle both farms share each day's luck, so they differ only where their plans differ. With six
  // farms each farm has its own luck, as real fields do; the plans still set the odds.
  let r = rand01(t.guided ? `${t.cycle}:${day}` : `${t.cycle}:${farm}:${day}`) * total;
  let drawn: TrialHazard | null = null;
  for (const [h, n] of list) {
    r -= n;
    if (r < 0) {
      drawn = h;
      break;
    }
  }
  // the newer problems: a second roll on a day the first left healthy (never in the guided planting)
  if (drawn === 'healthy' && !t.guided) {
    let x = rand01(`x:${t.cycle}:${farm}:${day}`);
    for (const [h, n] of Object.entries(extraWeightsFor(p, t.forecast, day)) as [TrialHazard, number][]) {
      x -= n;
      if (x < 0) return h;
    }
  }
  if (drawn) return drawn;
  return 'healthy';
}

/** The day's problems on a farm and how well each was caught (what the farm loses
    differs with its seed, fertilizer and sprayer: plotLoss). A problem carried over from one day to the next
    (RISK.carryOver) counts once, on the day it first showed: caught if it was dealt with on any of its days; if never
    dealt with, it costs the share of its stated cost at risk by the harvest (src/risk/config.ts: riskShare). */
function farmProblems(t: Trial, farm: number, lastDay: number) {
  const p = t.plans[farm];
  const problemOn = (day: number) => (WAKALA_YIELD_EFFECTS && MISSED_FOLLOW_UP_RETURNS ? hazardFor(t, farm, day) : baseHazard(t, farm, day));
  const out: { hazard: TrialHazard; day: number; caught: boolean; treated: boolean; scale: number; effect: number }[] = [];
  // how well the chosen way of treating worked (care/treatments.ts): 1 for the standard way
  const effectOn = (d: number, h: TrialHazard) => treatmentOf(h, t.checks[checkKey(farm, d)]?.treatment)?.effect ?? 1;
  for (let day = 1; day <= lastDay; day++) {
    const ep = RISK.carryOver ? shownOn(t, farm, day) : null;
    // a carried day is the same problem as the day before: counted on its first day
    if (ep && ep.start < day) continue;
    const carried = ep && carriesOver(ep.hazard, p) && lastDay > day && shownOn(t, farm, day + 1).start === day;
    if (ep && carried) {
      // the problem stayed on the farm: caught if it was dealt with on any of its days
      let end = day;
      while (end + 1 <= lastDay && shownOn(t, farm, end + 1).start === day) end++;
      let caught = false;
      let treated = false;
      let effect = 1;
      for (let d = day; d <= end; d++) {
        if (resolvedOn(t, farm, d, ep.hazard)) {
          caught = true;
          treated = !!t.checks[checkKey(farm, d)]?.treated;
          effect = effectOn(d, ep.hazard);
        }
      }
      out.push({ hazard: ep.hazard, day, caught, treated, scale: caught ? 1 : riskShare(lastDay + 1 - day), effect: treated ? effect : 1 });
      continue;
    }
    const h = problemOn(day);
    if (!DAMAGE[h].missed) continue;
    const rec = t.checks[checkKey(farm, day)];
    // with the effects off, a day whose problem came back is judged by how the player dealt with what they were shown
    const shown = WAKALA_YIELD_EFFECTS ? null : returnedProblem(t, farm, day);
    const caught = shown
      ? !!rec?.right && (rec.treated || !canTreat(shown.hazard, p))
      : !!rec?.right && (rec.treated || !canTreat(h, p)) && (h === 'hail' || canTreat(h, p));
    // a problem never dealt with costs what is at risk by the harvest (all of it, once it has been left long enough)
    const scale = !caught && RISK.carryOver && carriesOver(h, p) ? riskShare(lastDay + 1 - day) : 1;
    out.push({ hazard: h, day, caught, treated: !!rec?.treated, scale, effect: rec?.treated ? effectOn(day, h) : 1 });
  }
  return out;
}

/* ---------------- scheduled care (plots/data.ts ROUTINE) ---------------- */

/** Whether a farm is due this scheduled care at all: weeding on every farm, the stalk-borer spray on maize with a
    sprayer, the top-dress on a fertilizer that has one. */
export function routineApplies(t: Pick<Trial, 'routine' | 'plots' | 'plans' | 'crops'> & Partial<Pick<Trial, 'rest'>>, farm: number, job: RoutineJob): boolean {
  if (!t.routine || farm >= t.plans.length || isResting(t, farm)) return false;
  const r = plotsOf(t, farm)[0];
  if (job === 'topdress') return !!fertOf(r.fert).withoutTop;
  if (job === 'borer') return cropOf(t, farm) === 'maize' && (r.sprayer ?? 'knapsack') !== 'none';
  return true;
}

export const routineDone = (t: Pick<Trial, 'routine'>, farm: number, job: RoutineJob) => !!t.routine?.includes(`${farm}:${job}`);

/** Scheduled care whose last day is over by `day` and was not done. */
export function routineMissed(t: Pick<Trial, 'routine' | 'plots' | 'plans' | 'crops'>, farm: number, job: RoutineJob, day = CHECK_DAYS + 1): boolean {
  return routineApplies(t, farm, job) && ROUTINE[job].by < day && !routineDone(t, farm, job);
}

/** The share of a maize farm's harvest stalk borer takes, once its spray days are over by `day`: all of STALK_BORER
    unless the farm was sprayed, and then what its sprayer misses. A farm with no sprayer loses it all. */
export function borerLoss(t: Pick<Trial, 'routine' | 'plots' | 'plans' | 'crops'>, farm: number, r: PlotRecord, day = CHECK_DAYS + 1): number {
  if (!t.routine || cropOf(t, farm) !== 'maize' || ROUTINE.borer.by >= day) return 0;
  if (r.sprayer && r.sprayer !== 'none' && routineDone(t, farm, 'borer')) return STALK_BORER * (1 - sprayerOf(r.sprayer).cover.armyworm);
  return STALK_BORER;
}

/** What one problem costs one plot: the farm's loss, changed by the plot's seed, fertilizer and sprayer. `untopped`:
    the fertilizer's top-dress was missed, so the plot is as hungry as without it. */
export function plotLoss(h: TrialHazard, caught: boolean, treated: boolean, r: PlotRecord, scale = 1, effect = 1, untopped = false): number {
  const d = DAMAGE[h];
  let loss = caught ? d.caught : d.missed * scale;
  // a gentler way of treating stops a little less of the damage (care/treatments.ts)
  if (caught && treated && effect < 1) loss = d.caught + (d.missed - d.caught) * (1 - effect);
  // a pest or disease treated by spraying: each plot is saved as well as its sprayer covers it
  if ((h === 'armyworm' || h === 'aphids' || h === 'disease') && caught && treated && r.sprayer) {
    // a sprayer covers aphids as it covers armyworm: both are sprayed on the leaves
    const cover = sprayerOf(r.sprayer).cover[h === 'aphids' ? 'armyworm' : h];
    loss = d.caught + (d.missed - d.caught) * (1 - cover * effect);
  }
  const seed = seedOf(r.seed);
  if (h === 'drought') loss *= seed.drought;
  if (h === 'disease') loss *= seed.rust;
  if (h === 'nitrogen') loss *= untopped ? fertOf(r.fert).withoutTop!.hunger : fertOf(r.fert).hunger;
  return Math.min(0.6, loss);
}

/** What a plot's tools and tractor did to its yield: a tool that does not suit the job takes some off, and heavy
    tractors pack the soil. */
export function toolsFactor(r: PlotRecord, farm: number): number {
  let k = 1;
  for (const [job, tool] of Object.entries(r.tools ?? {}) as [PlotJob, NonNullable<PlotRecord['tools']>[PlotJob]][]) {
    if (tool) k *= 1 - MISFIT_COST[job] * (1 - toolFit(job, tool, farm));
  }
  if (r.tractor) k *= TRACTOR_PLOT[r.tractor].compaction;
  // the boom sprayer's wheels and drift, once it has sprayed from the seat (a problem, or stalk borer)
  if (r.sprayer && (r.tools?.spray === 'sprayer' || r.tools?.borer === 'sprayer')) k *= sprayerOf('boom').damage;
  return k;
}

const round1 = (x: number) => Math.round(x * 10) / 10;

/** What the farm plan and the farm's problems give its input set. `careDay`: scheduled care whose last day is before
    it counts as missed (by default, every job due by lastDay). */
function farmContext(t: Trial, farm: number, lastDay: number, careDay = lastDay + 1) {
  const p = t.plans[farm];
  // the catchment may not deliver all the irrigation the plan wants (src/water: the shared dam runs low)
  const watered = (t.delivered !== undefined && t.delivered < 1 ? { ...p, water: p.water * t.delivered } : p) as Plan;
  const factors = Object.fromEntries(PLAN_STEPS.map(s => [s.key, stepFactor(s.key, s.key === 'water' ? watered : p, t.forecast)])) as Record<StepKey, number>;
  // proposed effects from Wakala Agent, off until the agronomist's review (see WAKALA_YIELD_EFFECTS)
  const drive = t.tractor?.[farm];
  if (WAKALA_YIELD_EFFECTS && p.land === 'tractor' && drive) factors.land *= TRACTOR_Q_FACTOR.base + TRACTOR_Q_FACTOR.span * drive.Q;
  const farmShare = FARM_STEP_KEYS.reduce((n, k) => n * factors[k], 1);
  return { p, factors, farmShare, found: farmProblems(t, farm, lastDay), careDay };
}

/** One plot's harvest from its inputs, before rounding. Scheduled care counts once its last day is past the farm's
    last day so far: a missed weeding takes WEEDS_MISSED, a missed top-dress leaves the fertilizer without its CAN,
    and stalk borer takes its share unless the farm was sprayed. */
function growPlot(t: Trial, farm: number, r: PlotRecord, ctx: ReturnType<typeof farmContext>) {
  const seed = seedOf(r.seed);
  const day = ctx.careDay;
  // land turned by the tractor from the seat gets the tractor's land prep instead of the plan's
  const land = r.tractor && r.tools?.prep ? TRACTOR_LAND_FACTOR / ctx.factors.land : 1;
  const fert = fertOf(r.fert);
  const untopped = !!fert.withoutTop && routineMissed(t, farm, 'topdress', day);
  const care = routineMissed(t, farm, 'weeding', day) ? 1 - WEEDS_MISSED : 1;
  const own = { land, seed: seed.factor[t.forecast], fert: untopped ? fert.withoutTop!.factor : fert.factor, tools: toolsFactor(r, farm), care };
  const keep = ctx.found.reduce((n, q) => n * (1 - plotLoss(q.hazard, q.caught, q.treated, r, q.scale, q.effect, untopped)), 1) * (1 - borerLoss(t, farm, r, day));
  const bags = POTENTIAL_BAGS * PLOT_SHARE * ctx.farmShare * own.land * own.seed * own.fert * own.tools * own.care * keep;
  return { bags, keep, own, seed, untopped };
}

/** How each plot of a farm is growing so far, as a share of the best possible plot (1 = as good as it gets), for the
    crop's height and colour on the field. Problems seen so far count. `today`: scheduled care counts once its last
    day is before it (by default, all of it). */
export function plotGrowth(t: Trial, farm: number, lastDay = CHECK_DAYS, today = lastDay + 1): number[] {
  if (farm >= t.plans.length) return [1, 1, 1, 1];
  const ctx = farmContext(t, farm, lastDay, today);
  return plotsOf(t, farm).map(r => {
    const g = growPlot(t, farm, r, ctx);
    return Math.max(0.2, Math.min(1.2, (g.own.land * g.own.seed * g.own.fert * g.own.tools * g.own.care * g.keep) / 1.05));
  });
}

/** What a farm's harvest comes to: from the farm plan, its inputs, and the farm's
    problems as its inputs let them hurt it. */
export function harvestFarm(t: Trial, farm: number, lastDay = CHECK_DAYS): FarmResult {
  const rest = restOf(t, farm);
  if (rest) {
    const ones = Object.fromEntries(PLAN_STEPS.map(x => [x.key, 1])) as Record<StepKey, number>;
    const cost = REST[rest].cost;
    return { bags: 0, beans: 0, quality: 1, income: 0, costs: cost, profit: -cost, factors: ones, lost: 0, problems: [], plots: [], rested: rest };
  }
  const ctx = farmContext(t, farm, lastDay);
  // the soil the farm had at planting (src/soil)
  const sf = soilFactor(t.soil?.[farm]);
  const { p, factors, found } = ctx;
  const rows = plotsOf(t, farm);
  const plots: PlotResult[] = rows.map(r => {
    const g = growPlot(t, farm, r, ctx);
    const bags = round1(g.bags * sf);
    const beans = g.seed.beans ? round1(BEANS_BAGS * PLOT_SHARE * g.keep * sf) : 0;
    const lost = 1 - g.keep;
    let quality = 5 - Math.round(lost * 10) + g.seed.quality;
    if (p.harvest === 'early') quality = Math.min(quality, 3);
    if (p.harvest === 'late') quality -= 1;
    quality = Math.max(1, Math.min(5, quality));
    return { bags, beans, quality, income: Math.round(bags * PRICE_BY_QUALITY[quality] + beans * BEANS_PRICE), factors: g.own, lost, inputs: r };
  });
  const bags = round1(plots.reduce((n, x) => n + x.bags, 0));
  const beans = round1(plots.reduce((n, x) => n + x.beans, 0));
  const income = plots.reduce((n, x) => n + x.income, 0);
  const quality = bags > 0 ? Math.max(1, Math.min(5, Math.round(plots.reduce((n, x) => n + x.quality * x.bags, 0) / bags))) : 1;
  const lost = plots.reduce((n, x) => n + x.lost, 0) / plots.length;
  // the plots' own inputs together, and the farm-level seed and fertilizer as their average (for the comparison)
  const geo = (f: (x: PlotResult) => number) => Math.exp(plots.reduce((n, x) => n + Math.log(Math.max(1e-6, f(x))), 0) / plots.length);
  const plotFactor = geo(x => x.factors.land * x.factors.seed * x.factors.fert * x.factors.tools * (x.factors.care ?? 1));
  const out = { ...factors, seed: geo(x => x.factors.seed), fert: geo(x => x.factors.fert) };
  const costs = farmCost(t, farm) + (t.treatments[farm] ?? 0) + (t.fuel?.[farm] ?? 0);
  const untopped = routineMissed(t, farm, 'topdress', lastDay + 1);
  const problems = found
    .map(q => ({ hazard: q.hazard, day: q.day, caught: q.caught, loss: plots.reduce((n, x) => n + plotLoss(q.hazard, q.caught, q.treated, x.inputs, q.scale, q.effect, untopped), 0) / plots.length }))
    .sort((a, b) => b.loss - a.loss);
  const result: FarmResult = { bags, beans, quality, income, costs, profit: income - costs, factors: out, lost, problems, plots, plotFactor, ...(t.soil ? { soilFactor: sf } : {}), ...(t.routine ? { care: careOf(t, farm, rows[0], lastDay + 1) } : {}) };
  // the four rows of plots, each with its own strategy: the farm's harvest is theirs added up
  if (!hasStrategies(t, farm)) return result;
  const byRow = rowResults(t, farm, result, strategyCost(t, farm));
  const rowBags = round1(byRow.reduce((n, r) => n + r.bags, 0));
  const rowIncome = byRow.reduce((n, r) => n + r.income, 0);
  return { ...result, bags: rowBags, income: rowIncome, profit: rowIncome - costs, rows: byRow };
}

/** The scheduled care a farm was due by `day`: done or missed, and what each miss cost its harvest. */
function careOf(t: Trial, farm: number, r: PlotRecord, day: number): NonNullable<FarmResult['care']> {
  const fert = fertOf(r.fert);
  return ROUTINE_JOBS.filter(job => ROUTINE[job].by < day && (routineApplies(t, farm, job) || (job === 'borer' && cropOf(t, farm) === 'maize'))).map(job => {
    const done = routineDone(t, farm, job);
    const loss =
      job === 'weeding' ? (done ? 0 : WEEDS_MISSED) : job === 'topdress' ? (done || !fert.withoutTop ? 0 : 1 - fert.withoutTop.factor / fert.factor) : borerLoss(t, farm, r, day);
    return { job, done, loss };
  });
}

/* ---------------- what the plots showed ---------------- */

export interface PlotLesson {
  topic: 'Seed' | 'Fertilizer' | 'Tractor' | 'Land tool' | 'Sprayer';
  line: string;
  /** each choice tried, best first: its name and how much more (or less) a plot grew with it than with the reference */
  options: { name: string; change: number; plots: number }[];
}

/** Lower the first letter, unless the word is an abbreviation (DAP, CAN). */
const soft = (x: string) => (/^[A-Z]{2}/.test(x) ? x : x.charAt(0).toLowerCase() + x.slice(1));

/** TemoLima AI: what the player's plots showed, other things equal. For every plot, its harvest is set against the same
    plot (same farm, weather, problems and care) with just one input changed to a reference: long-season hybrid
    seed, no fertilizer, no tractor, no spray. The changes are averaged over the plots that had each choice. */
export function plotLessons(t: Trial): PlotLesson[] {
  const topics: { topic: PlotLesson['topic']; ref: string; refName: string; get: (r: PlotRecord) => string | undefined; set: (r: PlotRecord) => PlotRecord; name: (k: string) => string }[] = [
    { topic: 'Seed', ref: 'certified', refName: 'long-season hybrid', get: r => r.seed, set: r => ({ ...r, seed: 'certified' }), name: k => seedOf(k as SeedId).label.toLowerCase() },
    { topic: 'Fertilizer', ref: 'none', refName: 'no fertilizer', get: r => r.fert, set: r => ({ ...r, fert: 'none' }), name: k => (k === 'none' ? 'no fertilizer' : soft(fertOf(k as FertId).label)) },
    { topic: 'Tractor', ref: 'hand', refName: 'work by hand', get: r => r.tractor ?? 'hand', set: r => ({ ...r, tractor: undefined, tools: undefined }), name: k => (k === 'hand' ? 'by hand' : `${k} tractor`) },
    {
      topic: 'Land tool',
      ref: 'right',
      refName: 'the tool each farm needed',
      get: r => (r.tools?.prep ? r.tools.prep : undefined),
      set: r => r,
      name: k => toolName(k as ImplId).toLowerCase(),
    },
    { topic: 'Sprayer', ref: 'none', refName: 'no spray', get: r => r.sprayer, set: r => ({ ...r, sprayer: 'none' }), name: k => sprayerOf(k as never).label.toLowerCase() },
  ];
  const out: PlotLesson[] = [];
  const ctxs = t.plans.map((_, farm) => farmContext(t, farm, CHECK_DAYS));
  for (const tp of topics) {
    const by = new Map<string, number[]>();
    t.plans.forEach((_, farm) => {
      if (isResting(t, farm)) return;
      plotsOf(t, farm).forEach(r => {
        const k = tp.get(r);
        if (k === undefined) return;
        const real = growPlot(t, farm, r, ctxs[farm]).bags;
        const swap = tp.topic === 'Land tool' ? { ...r, tools: { ...r.tools, prep: prepNeed(farm).tool } } : tp.set(r);
        const ref = growPlot(t, farm, swap, ctxs[farm]).bags;
        by.set(k, [...(by.get(k) ?? []), ref > 0 ? real / ref - 1 : 0]);
      });
    });
    if (by.size < 2 && tp.topic !== 'Land tool') continue;
    if (!by.size) continue;
    const options = [...by.entries()]
      .map(([k, v]) => ({ k, name: tp.name(k), change: v.reduce((x, y) => x + y, 0) / v.length, plots: v.length }))
      .sort((x, y) => y.change - x.change);
    const pc = (x: number) => (Math.abs(x) < 0.005 ? '±0%' : `${x > 0 ? '+' : '−'}${Math.round(Math.abs(x) * 100)}%`);
    if (tp.topic === 'Sprayer' && options.every(o => Math.abs(o.change) < 0.005)) {
      out.push({ topic: tp.topic, line: 'Sprayers made no difference: no farm needed spraying.', options: [] });
      continue;
    }
    const body = options.map(o => `${o.name} ${o.k === tp.ref ? '(the yardstick)' : pc(o.change)}`).join(', ');
    out.push({ topic: tp.topic, line: `${tp.topic}, against ${tp.refName} on the same farm: ${body}.`, options: options.map(({ name, change, plots }) => ({ name, change, plots })) });
  }
  return out;
}

/* ---------------- why one farm beat another ---------------- */

export const HAZARD_WORDS: Record<TrialHazard, string> = {
  healthy: 'nothing',
  drought: 'drought',
  flood: 'waterlogging',
  nitrogen: 'hunger for plant food',
  armyworm: 'fall armyworm',
  aphids: 'aphids',
  disease: 'leaf rust',
  weeds: 'weeds',
  livestock: 'goats',
  wildlife: 'birds',
  hail: 'hail',
  virus: 'maize lethal necrosis',
  wind: 'wind damage',
  striga: 'striga',
  erosion: 'soil erosion',
  rodents: 'rats and mole rats',
  plantEarly: 'planting too early',
  plantLate: 'planting too late',
  harvestEarly: 'harvesting too early',
  harvestLate: 'harvesting too late',
};

const pct = (x: number) => `${Math.round(x * 100)}%`;
const bagsText = (x: number) => `${Math.abs(Math.round(x * 10) / 10)} bag${Math.abs(Math.round(x * 10) / 10) === 1 ? '' : 's'}`;

/** TemoLima AI: the reasons the farm that grew the most beat the farm that grew the least, from the player's own numbers. */
export function explain(t: Trial, results: FarmResult[]): { best: number; worst: number; lines: string[] } {
  // resting farms grew nothing on purpose: they are left out of the comparison (their soil is in the results)
  const grown = results.map((_, i) => i).filter(i => !results[i].rested);
  const order = (grown.length ? grown : results.map((_, i) => i)).sort((a, b) => results[b].bags - results[a].bags || results[b].profit - results[a].profit);
  const best = order[0];
  const worst = order[order.length - 1];
  const B = results[best];
  const W = results[worst];
  const lines: string[] = [];
  if (best === worst) {
    lines.push(`${farmName(best)} was the only farm planted: ${B.bags} bags of ${CROP_WORDS[cropOf(t, best)].name}. Plant two or more to compare.`);
    return { best, worst, lines };
  }
  const gap = B.bags - W.bags;
  const cropB = CROP_WORDS[cropOf(t, best)].name;
  const cropW = CROP_WORDS[cropOf(t, worst)].name;
  if (cropB !== cropW) {
    // different crops (the first cycle): the bags compare, but the plans were the same, so the problems tell the story
    lines.push(`${farmName(best)} grew ${B.bags} bags of ${cropB}; ${farmName(worst)} grew ${W.bags} bags of ${cropW}.`);
    const problems = (r: FarmResult) => [...new Set(r.problems.filter(q => q.loss >= 0.05).map(q => HAZARD_WORDS[q.hazard]))].slice(0, 2);
    for (const [i, r] of [[best, B], [worst, W]] as const) {
      const pr = problems(r);
      lines.push(`${farmName(i)} lost ${pct(r.lost)} of its ${CROP_WORDS[cropOf(t, i)].name}${pr.length ? ` (${pr.join(' and ')})` : ''}.`);
    }
    return { best, worst, lines };
  }
  if (gap < 0.05) {
    lines.push(`${farmName(best)} and ${farmName(worst)} grew the same: your change made no difference.`);
    return { best, worst, lines };
  }
  lines.push(`${farmName(best)} grew ${B.bags} bags of ${cropB}; ${farmName(worst)} grew ${W.bags}. That is ${bagsText(gap)} more.`);
  // split the gap between the steps (and the problems) by their share of the difference in log-yield
  const parts: { what: string; ln: number }[] = FARM_STEPS.map(s => ({
    what: s.key,
    ln: Math.log(B.factors[s.key]) - Math.log(W.factors[s.key]),
  }));
  parts.push({ what: 'plots', ln: Math.log(B.plotFactor ?? B.factors.seed * B.factors.fert) - Math.log(W.plotFactor ?? W.factors.seed * W.factors.fert) });
  parts.push({ what: 'problems', ln: Math.log(1 - B.lost) - Math.log(1 - W.lost) });
  parts.push({ what: 'soil', ln: Math.log(B.soilFactor ?? 1) - Math.log(W.soilFactor ?? 1) });
  const lnGap = parts.reduce((n, x) => n + x.ln, 0);
  const pb = t.plans[best];
  const pw = t.plans[worst];
  const top = parts
    .map(x => ({ ...x, bags: lnGap ? (gap * x.ln) / lnGap : 0 }))
    .filter(x => x.bags > 0.05)
    .sort((a, b) => b.bags - a.bags)
    .slice(0, 2);
  for (const x of top) {
    if (x.what === 'soil') {
      lines.push(`Soil: ${farmName(best)} had soil ${t.soil?.[best] ?? '?'} at planting, ${farmName(worst)} ${t.soil?.[worst] ?? '?'}. That is ${bagsText(x.bags)}. Rest a worn-out farm for a cycle.`);
    } else if (x.what === 'plots') {
      lines.push(`Inputs on ${farmName(best)} gave ${bagsText(x.bags)} more than ${farmName(worst)}'s.`);
    } else if (x.what === 'problems') {
      const worstProblems = [...new Set(W.problems.filter(q => q.loss >= 0.05).map(q => HAZARD_WORDS[q.hazard]))].slice(0, 2);
      lines.push(
        `Problems: ${farmName(worst)} lost ${pct(W.lost)} of its crop${worstProblems.length ? ` (${worstProblems.join(' and ')})` : ''}, ${farmName(best)} ${pct(B.lost)}. That is ${bagsText(x.bags)}.`,
      );
    } else {
      const key = x.what as StepKey;
      const step = stepOf(key);
      lines.push(`${step.label}: ${lower(optionOf(key, pb).label)} instead of ${lower(optionOf(key, pw).label)} gave ${bagsText(x.bags)} more.`);
      if (key === 'water') lines.push(`Maize needs about ${WATER_NEED} L/m² a week; the rain gave about ${FORECASTS[t.forecast].rain}.`);
    }
  }
  // scheduled care the farm that grew least missed, and what it cost
  const missed = (W.care ?? []).filter(c => !c.done && c.loss > 0);
  if (missed.length && !(B.care ?? []).some(c => !c.done)) {
    const loss = 1 - missed.reduce((n, c) => n * (1 - c.loss), 1);
    lines.push(`Care: ${farmName(worst)} missed its ${missed.map(c => ROUTINE[c.job].short).join(' and ')}, about ${pct(loss)} of its harvest. ${ROUTINE[missed[0].job].missed}`);
  }
  // the farm that grew most is not always the one that made most
  const rich = [...order].sort((a, b) => results[b].profit - results[a].profit)[0];
  if (rich !== best) {
    lines.push(`But ${farmName(rich)} made the most: ${money(results[rich].profit)} vs ${money(B.profit)}, as it cost less.`);
  }
  return { best, worst, lines };
}

/** Why a farm shows this problem, from its own plan and its plots (shown after a call, so the player links the sign
    to the cause). */
export function causeOf(h: TrialHazard, p: Plan, f: Forecast, rows?: PlotRecord[]): string {
  // the farm's inputs, on all its plots
  const r = rows?.[0];
  if (r && h === 'nitrogen') {
    if (r.fert === 'none' || r.fert === 'manure') return 'No fertilizer or only manure: the plants are hungry.';
    if (r.fert === 'basalTop' || r.fert === 'double') return 'Short of food, but the CAN top-dress keeps the loss small.';
    return 'The plants are short of food this week.';
  }
  if (r && h === 'drought' && r.seed === 'dt') return `${causeOf(h, p, f)} Its drought-tolerant seed copes better.`;
  if (r && h === 'disease' && p.pest !== 'none' && (r.seed === 'dense' || r.seed === 'saved')) return 'Close spacing or saved seed catch rust worst.';
  const total = waterTotal(p, f);
  switch (h) {
    case 'drought':
      return total < WATER_NEED
        ? `This farm gets ${p.water ? `${p.water} L/m² of water a week plus about ${FORECASTS[f].rain} of rain` : `only the rain, about ${FORECASTS[f].rain} L/m² a week`}. Maize needs about ${WATER_NEED}.`
        : 'A dry spell came even with the watering.';
    case 'flood':
      return total > WATER_TOO_MUCH ? `About ${total} L/m² a week with rain: more than maize can use.` : 'Heavy rain came this week.';
    case 'nitrogen':
      return p.fert === 'none'
        ? 'This farm got no fertilizer.'
        : p.fert === 'manure'
          ? 'Manure alone does not feed maize all season.'
          : p.fert === 'basal'
            ? 'Planting fertilizer runs out; maize needs a knee-high top-dress.'
            : p.seed === 'dense'
              ? 'Planted close, too many plants share the food.'
              : 'The plants are short of food this week.';
    case 'weeds':
      return p.land === 'slash' ? 'Slashing leaves weed roots, so they grow back.' : p.land === 'mulch' ? 'A few weeds came through the mulch.' : 'Weeds grow back after the first rains.';
    case 'armyworm':
    case 'aphids':
    case 'disease':
      return p.pest === 'none' ? "This farm's plan has no pest control." : p.seed === 'dense' && h === 'disease' ? 'Planted close, the leaves stay wet and disease spreads.' : '';
    case 'wildlife':
      return p.harvest === 'late' ? 'Dry cobs left standing feed the birds.' : '';
    case 'virus':
      return p.seed === 'dense' ? 'Planted close, the insects that carry the virus move plant to plant.' : p.pest === 'none' ? 'No pest control: the thrips and beetles that carry the virus went unchecked.' : 'The virus came in on insects from a neighbour’s maize.';
    case 'wind':
      return p.seed === 'dense' ? 'Planted close, the stalks grow thin and tall and fall in the wind.' : p.harvest === 'late' ? 'Dry stalks left standing snap in the wind.' : 'A strong wind came across the open land.';
    case 'striga':
      return p.fert === 'none' ? 'No fertilizer: striga does best on hungry soil.' : 'Striga seed lies in the soil for years and wakes with maize roots.';
    case 'erosion':
      return f === 'wet' ? 'A wet season: heavy rain runs down the slope and takes the topsoil.' : p.land === 'slash' || p.land === 'tractor' ? 'Bare soil and no cover: the rain carried it off.' : 'A heavy storm ran across the farm.';
    case 'rodents':
      return p.land === 'slash' ? 'The slashed bush round the farm hides the rats.' : 'Rats and mole rats came in from the bush.';
    case 'plantEarly':
      return 'Planted before the rains, as planned.';
    case 'plantLate':
      return 'Planted three weeks late, as planned.';
    case 'harvestEarly':
      return 'Picked while husks were green, as planned.';
    case 'harvestLate':
      return 'Left two weeks past ready, as planned.';
    default:
      return '';
  }
}

/* ---------------- planning help ---------------- */

/** One change per farm, each on a different step, so every farm tests one thing against Farm 1. */
/** The plan steps that buy something: their options open a few at a time (src/unlock/model.ts). The planting date and
    the harvest are timing, open from the start. */
export const BUYING_STEPS: StepKey[] = ['land', 'seed', 'fert', 'pest', 'water'];

/** A plan step's option can be chosen now. */
export const planOptionOpen = (s: UnlockHost, key: StepKey, id: string) => !BUYING_STEPS.includes(key) || isOpen(s, stepOf(key).options.findIndex(x => x.id === id));
/** Why a plan step's option can't be chosen yet, or null. */
export const planOptionBlock = (s: UnlockHost, key: StepKey, id: string) => {
  if (planOptionOpen(s, key, id)) return null;
  const st = stepOf(key);
  const i = st.options.findIndex(x => x.id === id);
  return lockBlock(s, i, `${st.label}: ${st.options[i].label}`);
};

export function suggestPlans(base: Plan, count: number, salt = 0, open: (key: StepKey, id: string) => boolean = () => true): Plan[] {
  const out: Plan[] = [base];
  const steps = FARM_STEP_KEYS;
  let k = salt;
  for (let i = 1; i < count; i++) {
    let plan = base;
    for (let tries = 0; tries < 40; tries++) {
      const key = steps[(k + tries) % steps.length];
      const opts = stepOf(key).options.filter(x => x.id !== String(base[key]) && open(key, x.id));
      if (!opts.length) continue;
      const pick = opts[(i + salt + tries) % opts.length];
      const candidate = setChoice(base, key, pick.id);
      if (!out.some(q => samePlan(q, candidate))) {
        plan = candidate;
        k = (k + tries + 1) % steps.length;
        break;
      }
    }
    out.push(plan);
  }
  return out;
}

/** What stops the farms being planted, or null when they can be. */
export function planProblem(t: Pick<Trial, 'plans' | 'plots'> & Partial<Pick<Trial, 'rest' | 'strategies' | 'forecast'>>, coins: number): string | null {
  const plans = t.plans;
  if (!plantedFarms(t).length) return 'Plant at least one farm: the family needs a harvest.';
  for (let i = 1; i < plans.length; i++) {
    if (isResting(t, i)) continue;
    const key = (k: number) => JSON.stringify(plotsOf(t, k).map(r => [r.seed, r.fert, r.sprayer]));
    const twin = plans.findIndex((q, j) => j < i && !isResting(t, j) && samePlan(q, plans[i]) && key(j) === key(i));
    if (twin >= 0) return `${farmName(i)} has the same plan and plots as ${farmName(twin)}. Change at least one thing.`;
  }
  const cost = trialCost(t);
  if (cost > coins) return `These plans cost ${money(cost)} and you have ${money(coins)}.`;
  return null;
}

export function newTrial(cycle: number, guided: boolean, base: Plan, starter: StarterCrop = 'maize'): Trial {
  const forecasts: Forecast[] = ['normal', 'dry', 'normal', 'wet'];
  return {
    cycle,
    guided,
    forecast: guided ? 'normal' : forecasts[(cycle - 1) % forecasts.length],
    plans: guided ? [COMMON_PLAN, COMMON_PLAN] : Array.from({ length: 6 }, () => farmPlan(base)),
    plots: Array.from({ length: guided ? 2 : 6 }, () => defaultPlots()),
    // the first planting period: the starter plant (maize unless picked) on Farm 1 (still to clear) and sukuma wiki on
    // Farm 2 (cleared, ready to plant)
    ...(guided ? { crops: [starter, 'kale'] as TrialCrop[], cleared: [1] } : {}),
    phase: 'plan',
    clock: guided ? 'fast' : 'daily',
    planted: null,
    day: 1,
    checks: {},
    treatments: guided ? [0, 0] : [0, 0, 0, 0, 0, 0],
    results: null,
  };
}
