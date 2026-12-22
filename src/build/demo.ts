/* The demo farm: what a demo code (codes.ts) opens. Every area stands and is at work, in the middle of a season, with
   something ready to do in each one, so the team can walk a partner straight to any part of the game. */

import { freshSeason, initialState, type GameState } from '../state';
import { FISH, STEPS } from '../fish/model';
import { PLANTING, saplingsHere } from '../forest/model';
import { GREENHOUSE, ghCropOf, newGreenhouse, type GhBed, type GhCropId } from '../greenhouse/model';
import { LIFE } from '../livestock/config';
import { newLife } from '../livestock/model';
import { LOAD_IDS, POWER_STEPS } from '../power/config';
import { CHECK_DAYS, COMMON_PLAN, checkKey, newTrial, suggestPlans, type Trial } from '../trials/model';
import { FULL, emptyField, needOf, type Field } from '../world/field';

/** The farm day the demo opens on: the greenhouse, the storehouse and every option are open by then. */
const DAY = 8;

/** Six farms, a crop on each, on the last day of checks before the harvest. */
function season(): { trial: Trial; field: Field } {
  const cycle = 2;
  const base = newTrial(cycle, false, COMMON_PLAN);
  const trial: Trial = { ...base, plans: suggestPlans(COMMON_PLAN, 6, 0), crops: ['maize', 'kale', 'beans', 'cabbage', 'spinach', 'yam'], phase: 'growing', clock: 'fast', planted: 0, day: CHECK_DAYS };
  const field = emptyField(cycle);
  trial.plans.forEach((_, f) => {
    field.marks[`${f}:prep`] = FULL;
    field.marks[`${f}:sow`] = FULL;
    const feed = needOf('setupFeed', trial, f);
    if (feed) field.marks[`${f}:setupFeed`] = feed;
    // the days before today were checked and cared for
    for (let d = 1; d < CHECK_DAYS; d++) {
      trial.checks[checkKey(f, d)] = { right: true, tries: 1, treated: true };
      field.marks[`${f}:t${d}`] = FULL;
    }
  });
  return { trial, field };
}

const bed = (crop: GhCropId, ready: number, watered: number): GhBed => ({ crop, planted: ready - ghCropOf(crop).grow, watered, ready, health: 100, score: 1, harvests: 1 });

/** The whole demo game, for a farmer. */
export function demoState(farmer: NonNullable<GameState['farmer']>, settings: GameState['settings']): GameState {
  const { trial, field } = season();
  const trees = saplingsHere();
  return {
    ...initialState,
    ...freshSeason,
    settings,
    farmer,
    demo: true,
    onboarded: true,
    view: 'world',
    fs: { phase: 'done', at: 'first', opened: true },
    starter: 'maize',
    coins: 100_000,
    points: 1500,
    level: 5,
    trial,
    field,
    trialHistory: [{ cycle: 1, farms: 2, best: 1, bags: [118, 126], profit: [21_000, 24_500] }],
    life: { ...newLife(), day: DAY, started: LIFE.startDay, coop: 'secure', shed: 'zero', larder: null, health: { cows: 96, hens: 95, fish: 97 } },
    tank: { level: 5000, herd: { cows: 5, hens: 12 }, cowsGiven: true },
    fish: { stocked: 1, fish: FISH.stock, grams: FISH.harvestG, done: STEPS.flatMap(s => s.tasks.filter(t => t.kind !== 'harvest').map(t => t.id)), care: { feedAm: DAY - 1, feedPm: DAY - 1, water: DAY - 1, net: DAY - 1 } },
    greenhouse: { ...newGreenhouse(), beds: [bed('tomatoes', DAY, DAY), bed('capsicum', DAY + 2, DAY), bed('cucumber', DAY + 1, DAY - 1), bed('strawberries', DAY, DAY)].slice(0, GREENHOUSE.beds) },
    power: { parts: Object.fromEntries(POWER_STEPS.map((p, i) => [p.id, { day: i + 1, score: 1, ...(p.default ? { option: p.default } : {}) }])), loads: [...LOAD_IDS], fuel: 120, battery: 8, day: DAY },
    // most of the holes planted, each tree a different age, and room left to plant today's
    forest: { holes: Array.from({ length: PLANTING.holes }, (_, i) => (i < PLANTING.holes - 3 && trees[i] ? { id: trees[i].id, day: DAY - 1 - Math.round(trees[i].days * (0.95 - i * 0.08)) } : null)) },
    produce: { day: DAY, store: { maize: 160, drybeans: 60, sukuma: 45, spinach: 30, cabbage: 40, tomatoes: 60, capsicum: 30, cucumber: 30, strawberries: 12, chillies: 10, sauce: 6, jam: 4, flour: 12 } },
    security: { owned: ['watch', 'locks', 'dog', 'light', 'fence'], hired: ['watchman'] },
  };
}
