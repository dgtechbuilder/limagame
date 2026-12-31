import { AREA_IDS, BEFORE_RAID, BUILD_POINTS, areaBlock, areaOf, builtAreas, isBuilt, type AreaId } from './build/areas';
import { DEFAULT_PAD, type PadSettings } from './input/pad';
import { DEFAULT_TRACTOR, type TractorSettings } from './business/tune';
import type { HudKey } from './hud/prefs';
import type { Lang } from './i18n/lang';
import { DEFAULT_VOLUME, volumeSettings, type VolumeSettings } from './audio/volume';
import { farmSignal } from './business/signal';
import { idBlock, lockBlock } from './unlock/model';
import { evidenceReduce, trackEvidence, type EvidenceAction, type EvidenceState } from './evidence/model';
import { WATER, coverPlanOf, waterBuyOf, waterBuyPrice, type DrawPolicy, type WaterBuyId } from './water/config';
import { capacityOf, coverQuote, tankOf } from './water/model';
import { treatmentOf } from './care/treatments';
import type { TankState } from './water/model';
import type { Ledger } from './credits/ledger';
import { trackWater } from './water/track';
import { DIMENSIONS, ROWS_PER_FARM } from './strategy/data';
import { riskReduce, type RiskAction, type RiskState } from './risk/model';
import { LIFE, issueOf, type CareId, type CoopId, type Group, type IssueId, type PreventId, type ShedId } from './livestock/config';
import { emptyHerd } from './livestock/buy';
import { buildCoop, buildShed, doCare, doPrevent, fishGrowth, fixIssue, giveCows, lifeOf, sellLarder, type LifeEvent, type LifeState } from './livestock/model';
import { checkDone, checkFix, checkPlan, type ChecksState } from './inspect/model';
import type { SubjectId } from './inspect/types';
import { addEntry, trackWallet, type WalletState } from './wallet/model';
import { MET_BONUS, focusRegion, give, givingOf, type GivingState, type RegionId } from './events/regions';
import { daysOn } from './events/days';
import { orgOf } from './events/orgs';
import { PRODUCTS, depositBlock, financeOf, payoutOf, settle, type FinanceState, type Goal, type ProductId } from './finance/model';
import { POWER, partOptionOf, stepOf, type LoadId, type StepId as PowerStepId } from './power/config';
import { fuelTankL, loadsAvailable, powerOf, stepBlock, type PowerState } from './power/model';
import { HUB, hubOf, levelOf as hubLevel, lessonOf, type HubSection, type HubState } from './tractor/hub';
import { DRILLS, drillOf } from './tractor/training';
import { PRODUCE, produceOf, sell as sellProduce, sellGrades, sellTo, stock, type GradePicks, type ProduceId, type ProduceState } from './produce/model';
import { STORAGE, methodsFor, isGraded, canUse, type StorageId } from './produce/quality';
import { cook as cookMeal, dishOf, RESTAURANT, type DishId } from './produce/restaurant';
import { harvestLine, nutritionOf, peopleDays } from './nutrition/data';
import { FISH, doCare as fishCare, doTask as fishTask, examined as fishExamined, fishOf, harvest as fishHarvest, netForSale, stockFish, type FishCareId, type FishState, type FishTab, type FishTaskId } from './fish/model';
import { FOREST, PLANTING, canPlant, grownRate, keepStanding, keptToday, plantOf, plantTree, plantedCount, quoteSale, saplingOf, sell, type ForestTab, type PlantId, type SaplingId, type ForestState } from './forest/model';
import { BED_NAMES, GREENHOUSE, ghCropOf, greenhouseOf, pickBed, plantBed, type GhCropId, type GreenhouseState } from './greenhouse/model';
import { make as makeProduct, recipeOf, STOREHOUSE, type RecipeId, type StorehouseState } from './storehouse/model';
import { trackSystems, coldRoom, repairCut, storeCtx } from './systems/track';
import { trackLife } from './livestock/track';
import { MEASURES, UPKEEP, lockOf, measureOf, type LockStep, type MeasureId } from './security/config';
import { cropsTaken, harvestLessTheft, lockRound, lockedTonight, securityOf, storeTheftShare, type SecurityState } from './security/model';
import { useCallback, useEffect, useReducer, useRef } from 'react';
import { FARMS, ROUND_POINTS, dayNumber } from './rounds/farms';
import {
  CHECK_DAYS,
  farmCost,
  COMMON_PLAN,
  DAMAGE,
  PRICE_BY_QUALITY,
  WRONG_FIX_COST,
  canTreat,
  checkKey,
  currentDay,
  explain,
  farmName,
  harvestFarm,
  hazardFor,
  newTrial,
  planProblem,
  plotsOf,
  trialCost,
  setChoice,
  suggestPlans,
  planOptionBlock,
  planOptionOpen,
  isResting,
  plantedFarms,
  type Plan,
  type StepKey,
  type Trial,
  type TrialSummary,
  CROP_WORDS,
  isStarter,
  type StarterCrop,
} from './trials/model';
import { soilAfter, soilOf, type RestKind, type SoilState } from './soil/model';
import { FOLLOW_UP } from './care/data';
import { FULL, ROUTINE_POINTS, carryNeeded, doneMask, emptyField, followUpLeft, plotLocked, routineLeft, treatCostFor, treatLeft, type Carry, type Field } from './world/field';
import { TRACTOR_BONUS, type ImplId } from './tractor/data';
import { rewardFor } from './tractor/sim';
import { OPTIONS, ROUTINE, TRACTOR_PLOT, plotCost, setPlotInput, toolName, tractorName, type PlotJob, type PlotKind, type TractorId } from './plots/data';
import { FACTORS, initialClimate, record, type ClimateState } from './climate/model';
import { payRate } from './climate/land';
import { CREDIT_TYPES, earn, reverse } from './credits/ledger';
import { payClock, settleDays, trackClimate } from './climate/track';
import { achClock, trackAchievements } from './achievements/track';
import { achOf, achOfSave, initialAch, streakReward, type AchState } from './achievements/model';
import { levelOf } from './progress/model';
import { brandOf, offerCode, type BrandId } from './partners/data';
import type { PartnerApplication } from './partners/catalogue';
import { routeTo } from './route';
import { DEFAULT_LOAN, type LoanAsk } from './finance/loan';
import type { SectionId } from './learn/glossary';
import { bookingRef, courseDate, courseOf, dayText, type TrainingBooking } from './training/data';
import { GIFT_POINTS, KG_PER_MEAL, STORE_GIFT_KG, addGift, giftOf, kakumaOf, kakumaPhase, produceName, type KakumaState } from './events/model';
import type { SfxKind } from './sfx';
import { cueOf, type ActCue } from './audio/actions';
import { money } from './money';
import { greens } from './region/model';
import { clearPiece, tidyFor, TIDY_TOTAL, type TidyState } from './tidy/model';
import { finishRun, soilCare, type CsaState } from './csa/model';
import { practiceOf, type CsaId } from './csa/data';
import { trackCsa } from './csa/track';
import { JOBS_MAX, onFarm, treatJob, type Job, type JobSpec } from './onsite/model';
import { PAYG, SHOP, activitiesDone, bizOf, contractDay, demoSlots, farmerAccepts, graduation, hireOutDay, offersFor, partnerBlock, partnerOf, planDay, requestsFor, runDay, scanFarm, shopBlock, type Biz, type Bookings, type Crop, type Drives, type FleetItem, type PartnerId } from './business/model';
import { cloudFlush, cloudSave } from './net/cloud';
import { skipPartnerSignals, usePartnerSignals } from './partners/tracking';
import { cloudRecords } from './net/cloudRecords';
import {
  GROWING_STEPS,
  HARVEST_EFFECT,
  PROCESSES,
  REWARDS,
  SHOP_TABS,
  STEP_META,
  STEPS,
  STORAGE_OPTIONS,
  TASK_TIPS,
  TASK_USES_ITEM,
  itemsFor,
  shopIndex,
  type HarvestChoice,
  type ShopTab,
  type StepId,
} from './data';

export type Modal =
  | { kind: 'menu' }
  /** practice: a Climate Smart Agriculture lesson open on the page (src/csa); daily: opened as today's drill */
  | { kind: 'climate'; tab?: ClimateTab; practice?: CsaId; daily?: boolean }
  | { kind: 'achievements'; tab?: AchTab }
  | { kind: 'welcome' }
  | { kind: 'settings'; tab?: SettingsTab }
  | { kind: 'shop'; tab: ShopTab }
  | { kind: 'steps'; step: StepId }
  | { kind: 'sale' }
  | { kind: 'storage' }
  | { kind: 'outcome' }
  | { kind: 'timing' }
  | { kind: 'rewards' }
  | { kind: 'value' }
  | { kind: 'process' }
  | { kind: 'info' }
  /** the loan calculator, and the quote it gives */
  | { kind: 'loan'; view?: 'calc' | 'quote' }
  /** farmer training: book a seat on a course */
  | { kind: 'training' }
  /** partners: their offers, and (for partners) every place in the game a brand can appear; brand: the offer to show */
  | { kind: 'partners'; tab?: PartnersTab; brand?: BrandId }
  /** the cows and the hens: today's care, their health, water, the coop, the herd (src/livestock) */
  | { kind: 'animals'; tab?: AnimalsTab }
  /** Farm checks: every full check, and the jobs planned from them (src/inspect/Checks.tsx); `subject` opens one */
  | { kind: 'checks'; subject?: SubjectId }
  /** keeping the farm safe from theft: what protects it, tonight's risks, the night reports (src/security) */
  | { kind: 'security'; tab?: SecurityTab }
  /** the farmer's wallet: every payment in and out (src/wallet) */
  | { kind: 'wallet'; tab?: WalletTab }
  /** money: savings, investments and profit tracking (src/finance) */
  | { kind: 'finance'; tab?: FinanceTab }
  /** Tracking: how successful the farm is: the sustainability score and every figure behind it (src/tracking) */
  | { kind: 'tracking'; tab?: TrackingTab }
  /** the power system: building it over the first 7 days, today's energy, what it does for the farm (src/power) */
  | { kind: 'power'; tab?: PowerTab }
  /** the market stall: up to 25 kg of the store sold a day, the restaurant beside it, and what the food is worth to
      eat (src/produce, src/nutrition) */
  | { kind: 'market'; tab?: MarketTab }
  /** the market stall or the restaurant played: customers walk in, order, and are served (src/shop) */
  | { kind: 'serve'; shop: 'market' | 'restaurant' }
  /** the greenhouse, where Farm 7 was: its four beds (src/greenhouse), bed 0 to 3 */
  | { kind: 'greenhouse'; bed: number }
  /** the mini forest: its native trees, bushes and grasses, and a plant's card (src/forest) */
  | { kind: 'forest'; tab?: ForestTab; plant?: PlantId; tree?: SaplingId }
  /** the fish pond between the farmhouse and the coop: today's care, the aquaculture training steps, the fish's
      health and the harvest (src/fish) */
  | { kind: 'fish'; tab?: FishTab }
  /** the storehouse, where Farm 8 was: the store, the greenhouse's picks brought in, and what is made (src/storehouse) */
  | { kind: 'storehouse'; tab?: StoreTab }
  /** the tractor game: plough the mini farm in 30 seconds, round rocks, trees and holes (src/minifarm) */
  | { kind: 'tractorGame' }
  /** Farm words: what every fertilizer, spray, tool and machine is, and the Farm basics lessons (src/learn) */
  | { kind: 'glossary'; tab?: GlossaryTab }
  /** the Farm atlas: seeds, tools, machines, water and power, animals in 3D, each with its parts, lesson and quiz
      (src/atlas); item: one subject on the shelf */
  | { kind: 'atlas'; shelf?: AtlasShelf; item?: string }
  /** Special events: what is happening across the game world, the special days, the regions in need and the Donate
      page (src/events); region: the region to show */
  | { kind: 'events'; tab?: EventsTab; region?: RegionId }

  /** the Kakuma special event with the World Food Programme: learn and give (src/events) */
  | { kind: 'kakuma'; tab?: KakumaTab };

/** The dialog after something worked: a sale, a training booked, a storage upgrade. It replaces the short message
    at the top of the screen for these, so the player cannot miss it (components/Success.tsx, screens/Success.tsx). */
export type Success =
  | {
      kind: 'sale';
      id: number;
      /** the shop's Sell Food, or the season's harvest */
      from: 'shop' | 'season';
      item: string;
      /** the shop item sold (Sell another sells one more of it) */
      itemId?: string;
      qty: number;
      price: number;
      earned: number;
      points: number;
      /** bags of it left in the shop */
      left?: number;
      /** the season's sale: where it sold, bags lost in store, the process, the costs taken off */
      at?: 'gate' | 'market';
      lost?: number;
      process?: string | null;
      costs?: number;
      quality?: number;
    }
  | { kind: 'training'; id: number; course: string; date: string; ref: string; price: number }
  | { kind: 'storage'; id: number; from: string; to: string; saved: number; extra: number }
  /** the morning after a night with news: thefts, predators, deaths, a new problem with the animals */
  | { kind: 'night'; id: number; nights: number; day: number; events: LifeEvent[] }
  /** day 2: the animals come into the player's care, and the farm's safety is theirs to look after */
  | { kind: 'day2'; id: number }
  /** a morning with something new to build or open (the cow shed on day 3, the greenhouse and the storehouse on day 4, a power part) */
  | { kind: 'morning'; id: number; day: number; lines: { icon: string; title: string; text: string; go: Modal; lesson?: number }[] };

/** Player settings. They are kept on this device and survive Reset progress. */
export interface Settings {
  /** how the people and animals are drawn: retro anime (cel shading, ink outlines, big eyes) or the original look */
  art: 'anime' | 'original';
  /** 3D farm quality: auto drops shadows on slow phones; low always does; high never does */
  graphics: 'auto' | 'high' | 'low';
  /** stop the bobbing, pulsing and sliding animations */
  reduceMotion: boolean;
  /** read the guide's lines and the messages aloud */
  voice: boolean;
  /** the happy sound effects when an action or a flow is completed (src/sfx.ts) */
  sound: boolean;
  /** the dialog after an upgrade (better storage): it can be turned off in the dialog or in Settings */
  upgradeNotes: boolean;
  /** the player's country (ISO code, picked when the farmer is made): money is shown in its currency; "" is US dollars */
  country: string;
  /** night mode on the 3D farm: follow the phone's clock (night from 7 pm to 6 am), or always day, or always night */
  night?: 'auto' | 'day' | 'night';
  /** game controllers (Xbox, PlayStation, Nintendo and others): button names, swaps, rumble, own button setup */
  pad?: PadSettings;
  /** the tractor business's drive: speed, steering, touch controls, its sounds and its dust and smoke (business/tune.ts) */
  tractor?: TractorSettings;
  /** Data saver (src/net/connection.ts): auto follows the phone (its data saver, or a 2G-speed link); on always saves data */
  data?: 'auto' | 'on' | 'off';
  /** Home screen (src/hud/prefs.ts): the farm's buttons the player has hidden (false); a missing key is shown */
  hud?: Partial<Record<HudKey, boolean>>;
  /** Settings → Sound (src/audio/volume.ts): the overall volume (2% to start) and each kind of sound's share of it */
  volume?: VolumeSettings;
  /** the game's language (src/i18n): English, or Kiswahili where a line has been translated */
  lang?: Lang;
}
export type SettingsTab = 'farmer' | 'game' | 'sound' | 'display' | 'home' | 'tractor' | 'controller' | 'help';
export type ClimateTab = 'overview' | 'csa' | 'land' | 'areas' | 'emissions' | 'water' | 'tank' | 'credits' | 'shocks' | 'activity';
/** My Progress (the achievements page): the journey of certification levels, the modules, today, badges, certificates */
export type AchTab = 'journey' | 'modules' | 'today' | 'badges' | 'certificates';
export type PartnersTab = 'offers' | 'placements' | 'join' | 'shortlist';
export type AnimalsTab = 'today' | 'health' | 'water' | 'coop' | 'shed' | 'herd';
export type SecurityTab = 'lockup' | 'protect' | 'risk' | 'reports';
export type WalletTab = 'history' | 'climate' | 'summary';
export type FinanceTab = 'overview' | 'savings' | 'invest' | 'profit';
export type PowerTab = 'build' | 'today' | 'impact' | 'history';
export type TrackingTab = 'overview' | 'sustainability' | 'climate' | 'water' | 'soil' | 'power' | 'money' | 'harvest' | 'animals';
export type MarketTab = 'sell' | 'restaurant' | 'nutrition' | 'sales';
export type StoreTab = 'store' | 'harvest' | 'produce';
/** the Farm words page: the Farm basics lessons, or one section of words (src/learn/glossary.ts) */
export type GlossaryTab = 'basics' | SectionId;
export type AtlasShelf = 'seeds' | 'tools' | 'machines' | 'water' | 'animals';
/** Special events (src/events): happening now, the special days, the regions in need, the Donate page */
export type EventsTab = 'now' | 'days' | 'regions' | 'donate';
export type KakumaTab = 'about' | 'foods' | 'life' | 'donate';
export const DEFAULT_SETTINGS: Settings = { art: 'anime', graphics: 'auto', reduceMotion: false, voice: false, sound: true, upgradeNotes: true, country: '', night: 'auto', pad: DEFAULT_PAD, tractor: DEFAULT_TRACTOR, volume: DEFAULT_VOLUME };

/** Stage index: 0–5 = the farming step being worked on, 6 = harvested and selling, 7 = season sold. */
export const SELLING = 6;
export const SOLD = 7;

export interface SeasonResult {
  season: number;
  health: number; // 0..1
  stepScores: Partial<Record<StepId, number>>;
  choice: HarvestChoice;
  bagsHarvested: number;
  bagsSold: number;
  quality: number;
  storage: string;
  processId: string | null;
  revenue: number;
  spend: number;
  profit: number;
  days: number;
}

export interface Prices {
  farmgate: number;
  market: number;
  transport: number;
  storage: number;
}

/** First session: create → walk → review (→ retry) → the whole farm opens → second review → done. */
export type FsPhase = 'create' | 'story' | 'walk1' | 'update' | 'review1' | 'walkRetry' | 'retry' | 'walk2' | 'review2' | 'done';

/** The best result for one field round: read right (and on which look), or still missed. */
export interface RoundRecord {
  right: boolean;
  /** which look got it right (1 or 2), or how many looks so far */
  tries: number;
}

/** Which part of the field rounds to open in design review (the rounds keep their own place otherwise). */
/** A screen to go back to, and whether it had been opened from the main menu. */
export interface BackStep {
  modal: Modal;
  fromMenu: boolean;
}
export type TrialsTab = 'farms' | 'sustain';
export type BizTab = 'today' | 'hub' | 'calendar' | 'trend' | 'partners' | 'fleet';
export type RoundsView = 'map' | 'look' | 'judge' | 'right' | 'wrong' | 'summary';

export interface GameState {
  settings: Settings;
  /** the sound effect the last action earned (App plays it once): a completed action, or a completed flow */
  /** kind: the reward cue (none for an action that only makes its own sound); act: the action's own sound (src/audio/actions.ts) */
  sfx: { id: number; kind: SfxKind | null; act?: ActCue | null } | null;
  /** climate tracking: emissions, carbon stored, water, pollution, soil, credits (src/climate/model.ts) */
  climate: ClimateState;
  /** achievements: badges won, the daily streak, certificates (src/achievements/model.ts); missing in older saves */
  ach?: AchState;
  /** the pop-up announcing a badge, a certificate or a new day of the streak (not saved) */
  award: { id: number; title: string; line: string } | null;
  /** the farm screen: the walkable 3D farm, or the classic painted one */
  view: 'world' | 'classic';
  /** the farm view was picked in Settings (a save from before the 3D farm without it opens on the 3D farm) */
  viewPicked?: boolean;
  /** the screen on top was opened from the main menu, so Back goes back to the menu */
  fromMenu: boolean;
  /** the screens this one was opened from (Animals → Farm checks), so Back returns to them in turn (not saved) */
  back?: BackStep[];
  /** the screen on top was reached by typing or reloading its address, so Back goes up to its list (not saved) */
  byAddress?: boolean;
  /** counts every "back to the farm", so screens the farm world keeps to itself (the tractor, a check) close too */
  navSeq: number;
  /** counts the menu's "Tractor" taps, which the farm world answers by walking to the tractor */
  rideReq: number;
  /** field work done by hand in the farm world, for the current cycle */
  field: Field;
  // the six farms: one crop grown to a different plan on each farm, compared at harvest
  trial: Trial | null;
  trialHistory: TrialSummary[];
  /** the plan the player kept from an earlier cycle; the next cycle starts from it */
  recipe: Plan | null;
  trialsOpen: boolean;
  /** Mission's section on show: the six farms, or the farm's sustainability (/mission/sustainability; not saved) */
  trialsTab?: TrialsTab;
  /** the tractor business (business/model.ts); missing in saves from before it */
  biz?: Biz;
  bizOpen: boolean;
  /** the tractor business's section on show (/tractor-business/hub; not saved) */
  bizTab?: BizTab;
  /** the field rounds are checking the six farms (not the everyday beds) */
  roundsTrial: boolean;
  // field rounds
  /** start: the day the player first opened the rounds (the 21-day crop cycle counts from it); done: today's results, by farm */
  rounds: { start: number | null; day: number; done: Record<string, RoundRecord> };
  roundsOpen: boolean;
  roundsView: RoundsView | null;
  /** design review only: show one situation, as hazard:crop:stage */
  roundsDemo: string | null;
  /** design review only: open one of the farm world's screens from Wakala Agent (see world/World.tsx WORLD_DEMOS) */
  worldDemo: string | null;
  // first session
  farmer: { name: string; look: number } | null;
  /** page: the story page shown (0–2) while phase is 'story' */
  fs: { phase: FsPhase; at: 'first' | 'lower'; opened: boolean; page?: number };
  /** the starter plant picked on walking into the farm for the first time (it grows on Farm 1 in the first planting
      period); null: still to pick. Games from before the pick count as maize. */
  starter: StarterCrop | null;
  /** reminder shown in Messages, e.g. the bean shamba to check tomorrow */
  note: string | null;
  // UI
  modal: Modal | null;
  plotSelected: boolean;
  toast: { id: number; text: string } | null;
  /** the dialog after something worked (not saved) */
  success: Success | null;
  // player
  onboarded: boolean;
  coins: number;
  water: number; // thousands of litres
  level: number;
  xp: number;
  points: number;
  playSeconds: number;
  stock: Record<string, number>;
  inventory: string[]; // shop items owned (one entry per unit)
  redeemed: string[];
  /** the loan calculator's last amounts (missing in older saves) */
  loan?: LoanAsk;
  /** training courses booked (missing in older saves) */
  trainings?: TrainingBooking[];
  /** partner offers the player saved (src/partners/data.ts; missing in older saves) */
  offers?: BrandId[];
  /** Partners › Partner with us: the ways a partner tapped Interested on (src/partners/catalogue.ts; missing in older saves) */
  partnerPicks?: string[];
  /** Partners › Open to partner: the applications sent from this device (missing in older saves) */
  partnerApps?: PartnerApplication[];
  /** money at risk: the button as last seen, and every problem dealt with (src/risk/model.ts; missing in older saves) */
  risk?: RiskState;
  /** water: the tank, the animals, the shared catchment, crop cover (src/water; missing in older saves) */
  tank?: Partial<TankState>;
  /** every kind of credit earned and paid (src/credits/ledger.ts; missing in older saves) */
  ledger?: Ledger;
  /** the evidence layer: decisions, cohort tags, "tried it on your farm?" answers (src/evidence; missing in older saves) */
  evidence?: Partial<EvidenceState>;
  /** the daily tidy-up: today's bushes and rocks cleared, and the tidy streak (src/tidy/model.ts; missing in older saves) */
  tidy?: TidyState;
  /** jobs waiting to be done by hand on the 3D farm: walk to each spot and work there (src/onsite; missing in older saves) */
  jobs?: Job[];
  /** Climate Smart Agriculture: the practices learned and their skills, the daily drill, the field clock (src/csa; missing in older saves) */
  csa?: Partial<CsaState>;
  /** the six farms' soil health, cycles cropped in a row and cycles rested (src/soil; missing in older saves) */
  soil?: Partial<SoilState>;
  collectedDay: Record<string, string>; // milk/eggs → date last collected
  /** the cows and the hens: care, health, problems, the coop (src/livestock) */
  life?: Partial<LifeState>;
  /** full checks: early signs dealt with or planned, and the day each was last checked all over (src/inspect) */
  checks?: Partial<ChecksState>;
  /** theft: the measures in place, what was taken, the night reports (src/security) */
  security?: Partial<SecurityState>;
  /** every payment in and out of the farmer's money (src/wallet; missing in older saves) */
  wallet?: Partial<WalletState>;
  /** savings, investments and what they earned (src/finance; missing in older saves) */
  finance?: Partial<FinanceState>;
  /** the power system (src/power) */
  power?: Partial<PowerState>;
  /** the farm's own tractor: training, condition, diesel (src/tractor/hub.ts) */
  hub?: Partial<HubState>;
  /** the areas of the farm that stand (src/build/areas.ts). Missing: all of them (older saves, the demo farm) */
  areas?: AreaId[];
  /** a new game's locust swarm: still to come as the farmer first walks in, or over (missing: this game has none) */
  raid?: 'coming' | 'over';
  /** opened with a demo code: the fully built farm (src/build/demo.ts) */
  demo?: boolean;
  /** the store of produce and the market stall (src/produce) */
  produce?: Partial<ProduceState>;
  /** the greenhouse, where Farm 7 was (src/greenhouse) */
  greenhouse?: Partial<GreenhouseState>;
  /** the mini forest's stands of native plants (src/forest; missing in older saves: every stand grown) */
  forest?: Partial<ForestState>;
  /** the fish pond and its aquaculture training (src/fish; missing in older saves: an empty pond at step 1) */
  fish?: Partial<FishState>;
  /** the storehouse, where Farm 8 was: what it has made (src/storehouse) */
  storehouse?: Partial<StorehouseState>;
  /** the seed, fertilizer and sprayer last chosen at the shed: new farms start with them */
  prefs?: Partial<Record<PlotKind, string>>;
  /** the Farm basics lessons read (their index in BASICS, src/learn/glossary.ts) */
  basics?: number[];
  /** gifts to the regions in need (src/events/regions.ts; missing in older saves) */
  giving?: Partial<GivingState>;
  /** the Kakuma special event: the gifts given, and whether its pop-up is tucked away (src/events; missing in older saves) */
  kakuma?: Partial<KakumaState>;
  // season
  season: number;
  day: number;
  stage: number;
  stepScores: Partial<Record<StepId, number>>;
  doneTasks: string[];
  seasonSpend: number;
  harvestChoice: HarvestChoice;
  harvested: { bags: number; quality: number } | null;
  prices: Prices;
  storage: string;
  processId: string;
  history: SeasonResult[];
  farmView: number; // index into history
  showPicker: boolean;
}

const initialStock = Object.fromEntries(SHOP_TABS.find(t => t.id === 'food')!.items.map(i => [i.id, i.stock![0]]));

/** A 90 kg bag of maize (stored money: 1 = KSh 10): KSh 3,000 at the farm gate, KSh 3,800 at market; transport and
    storage are entered per 10 bags (KSh 1,500 and KSh 1,000: KSh 150 and KSh 100 a bag). */
export const DEFAULT_PRICES: Prices = { farmgate: 300, market: 380, transport: 150, storage: 100 };

export const freshSeason = {
  day: 0,
  stage: 0,
  stepScores: {},
  doneTasks: [] as string[],
  seasonSpend: 0,
  harvestChoice: 'wait2' as HarvestChoice,
  harvested: null,
  storage: 'home',
  processId: 'processing',
};

export const initialState: GameState = {
  settings: DEFAULT_SETTINGS,
  climate: initialClimate,
  ach: initialAch,
  award: null,
  view: 'world',
  fromMenu: false,
  navSeq: 0,
  rideReq: 0,
  field: emptyField(),
  trial: null,
  trialHistory: [],
  recipe: null,
  trialsOpen: false,
  bizOpen: false,
  roundsTrial: false,
  rounds: { start: null, day: 0, done: {} },
  roundsOpen: false,
  roundsView: null,
  roundsDemo: null,
  worldDemo: null,
  farmer: null,
  fs: { phase: 'create', at: 'first', opened: false },
  starter: null,
  areas: undefined,
  raid: undefined,
  demo: undefined,
  note: null,
  modal: null,
  plotSelected: false,
  toast: null,
  success: null,
  sfx: null,
  onboarded: false,
  // enough for the first planting of two 4-acre farms (src/farmSize.ts), and a margin
  coins: 30000,
  water: 20,
  level: 1,
  xp: 0.1,
  points: 0,
  playSeconds: 0,
  stock: initialStock,
  inventory: [],
  redeemed: [],
  loan: DEFAULT_LOAN,
  trainings: [],
  offers: [],
  partnerPicks: [],
  collectedDay: {},
  season: 1,
  ...freshSeason,
  prices: DEFAULT_PRICES,
  history: [],
  farmView: 0,
  showPicker: false,
};

/* ------------------------------------------------------------------ */
/* Rules                                                                */
/* ------------------------------------------------------------------ */

const stepDef = (id: StepId) => STEPS.find(d => d.id === id)!;
export const stepIndex = (id: StepId) => STEPS.findIndex(d => d.id === id);
export const currentStep = (s: GameState): StepId | null => (s.stage < STEPS.length ? STEPS[s.stage].id : null);

export const tasksDone = (s: GameState, id: StepId) => stepDef(id).tasks.filter(t => s.doneTasks.includes(t.id)).length;

/** 0..1: how much of the recommended work in a step has been done. */
export const stepScore = (s: GameState, id: StepId) => Math.min(1, tasksDone(s, id) / STEP_META[id].need);

/** Crop health so far: average score of the growing steps reached (finished steps use their final score). */
export function cropHealth(s: GameState): number | null {
  const reached = GROWING_STEPS.filter(id => stepIndex(id) <= s.stage);
  if (!reached.length) return null;
  const total = reached.reduce((sum, id) => sum + (s.stepScores[id] ?? stepScore(s, id)), 0);
  return total / reached.length;
}

/** Health used for the harvest: unfinished or skipped growing steps count as zero. */
const finalHealth = (s: GameState) =>
  GROWING_STEPS.reduce((sum, id) => sum + (s.stepScores[id] ?? 0), 0) / GROWING_STEPS.length;

export function expectedHarvest(s: GameState, choice: HarvestChoice) {
  const h = s.stage >= stepIndex('harvest') ? finalHealth(s) : (cropHealth(s) ?? 0);
  const fx = HARVEST_EFFECT[choice];
  // 90 kg bags from Farm Moja's acre: 18 for a neglected crop, up to 36 for a healthy one (as the six farms: trials/model.ts)
  const bags = Math.round((18 + 18 * h) * fx.yieldFactor);
  const quality = Math.max(1, Math.min(5, Math.round(1 + 4 * h) + fx.qualityShift));
  return { bags, quality, health: h };
}

/** Coins earned per bag at market after transport and storage (both entered per 10 bags). */
export const profitPerBag = (p: Prices) => Math.round((p.market - (p.transport + p.storage) / 10) * 10) / 10;

/** Where the harvest sells: at the gate when the gate pays more a bag than the market after its costs. */
export const sellAt = (p: Prices): 'gate' | 'market' => (p.farmgate > profitPerBag(p) ? 'gate' : 'market');
/** Coins a bag of top-grade grain fetches where it sells (the better of the gate and the market after costs). */
export const basePerBag = (p: Prices) => Math.max(0, sellAt(p) === 'gate' ? p.farmgate : profitPerBag(p));

/** The price a grade fetches against top grade (5 stars), as on the six farms (trials/model.ts PRICE_BY_QUALITY). */
export const qualityPrice = (quality: number) => PRICE_BY_QUALITY[Math.max(1, Math.min(5, Math.round(quality)))] / PRICE_BY_QUALITY[5];

export function saleQuote(s: GameState, processId: string | null) {
  const storage = STORAGE_OPTIONS.find(o => o.id === s.storage)!;
  const harvestCare = s.stepScores.harvest ?? stepScore(s, 'harvest');
  const loss = storage.loss * (1 - 0.5 * harvestCare); // good handling halves losses
  const bags = s.harvested?.bags ?? 0;
  // thieves take a share of the maize while it waits in store (src/security): less in a guarded warehouse
  const stolen = Math.round(bags * storeTheftShare(s));
  const bagsSold = Math.max(0, Math.round(bags * (1 - loss)) - stolen);
  const process = processId ? PROCESSES.find(p => p.id === processId)! : null;
  // the grade sets the price: a lower grade fetches less a bag
  const price = basePerBag(s.prices) * qualityPrice(s.harvested?.quality ?? 5) * (1 + (process ? process.profitIncrease / 100 : 0));
  // storage is paid on every bag put in store, the ones that spoil there too
  const costs = bags * storage.costPerBag + (process ? process.cost : 0);
  const gross = bagsSold * price;
  const revenue = Math.max(0, Math.round(gross - costs));
  return { bagsSold, lost: bags - bagsSold - stolen, stolen, price, costs, gross: Math.round(gross), revenue, at: sellAt(s.prices) };
}

/** What a shop item cost (one unit), or 0. */
const shopPrice = (id: string) => SHOP_TABS.flatMap(t => t.items).find(i => i.id === id)?.price ?? 0;
/** Shop items that are kept for good (equipment): one of each is enough. Tanks add up; fertilizer is used up. */
const KEEPS = new Set(SHOP_TABS.find(t => t.id === 'equipment')!.items.map(i => i.id));

export const daysToHarvest = (s: GameState) =>
  STEPS.slice(s.stage, stepIndex('harvest')).reduce((d, st) => d + STEP_META[st.id].days, 0);

export const today = () => new Date().toISOString().slice(0, 10);

/* ------------------------------------------------------------------ */
/* Reducer                                                              */
/* ------------------------------------------------------------------ */

export type Action =
  | { type: 'open'; modal: Modal }
  | { type: 'close' }
  /** the clock's check (on opening the game, coming back to it, and every minute): a day that has ended is paid */
  | { type: 'climateTick' }
  /** back to the farm from anywhere: closes every screen on top of it */
  | { type: 'home' }
  /** back to the farm and walk to the tractor (the farm world picks this up) */
  | { type: 'ride' }
  | { type: 'selectPlot'; on: boolean }
  | { type: 'onboarded' }
  | { type: 'buy'; id: string; price: number; name: string }
  | { type: 'sell'; id: string; price: number; name: string }
  | { type: 'task'; step: StepId; id: string; price: number; name: string; water?: number }
  | { type: 'finishStep'; step: StepId }
  | { type: 'water'; litres: number }
  | { type: 'chooseHarvest'; choice: HarvestChoice }
  | { type: 'harvest' }
  | { type: 'prices'; prices: Prices }
  | { type: 'storage'; id: string }
  | { type: 'process'; id: string }
  | { type: 'completeSale'; processId: string | null }
  | { type: 'newSeason' }
  | { type: 'redeem'; id: string }
  | { type: 'farm'; index: number }
  | { type: 'collect'; id: string; text: string; coins: number }
  | { type: 'toast'; text: string }
  /** a Farm basics lesson read to the end (src/learn) */
  | { type: 'basicsRead'; lesson: number }
  /** close the dialog after something worked */
  | { type: 'dismissSuccess' }
  /** the loan calculator's amounts */
  | { type: 'loanAsk'; ask: Partial<LoanAsk> }
  /** book a seat on a training course */
  | { type: 'bookTraining'; id: string }
  /** the Kakuma event: give money or a food gift bought with money (KAKUMA_GIFTS), or produce from the store */
  | { type: 'kakumaGive'; gift: string }
  | { type: 'finDeposit'; amount: number }
  | { type: 'finWithdraw'; amount: number }
  | { type: 'finInvest'; product: Exclude<ProductId, 'savings'>; amount: number }
  | { type: 'finSell'; id: number }
  | { type: 'finGoal'; goal: Goal | null }
  | { type: 'kakumaGiveStore'; produce: ProduceId }
  /** the Kakuma pop-up on the farm: tucked into its round button, or open again */
  | { type: 'kakumaTuck'; tucked: boolean }
  | { type: 'tick'; seconds: number }
  | { type: 'picker'; on: boolean }
  | { type: 'reset'; state: Partial<GameState> }
  | { type: 'farmer'; name: string; look: number }
  | { type: 'settings'; patch: Partial<Settings> }
  | { type: 'rounds'; open: boolean; view?: RoundsView | null; demo?: string | null; trial?: boolean }
  | { type: 'trials'; open: boolean; tab?: TrialsTab }
  | { type: 'trialNew' }
  | { type: 'starter'; crop: StarterCrop }
  /** the locusts and the fires are over: the farm is bare, to be built again area by area (src/build) */
  | { type: 'raidOver' }
  /** an area built on its site on the 3D farm */
  | { type: 'areaBuild'; id: AreaId }
  | { type: 'trialPlan'; farm: number; key: StepKey; value: string }
  | { type: 'trialSuggest' }
  /** rest a farm this cycle instead of planting it (src/soil), or plant it again: rest null */
  | { type: 'trialRest'; farm: number; rest: RestKind | null }
  | { type: 'trialPlant'; clock: Trial['clock'] }
  | { type: 'trialCheck'; farm: number; day: number; right: boolean; tries: number; physical?: boolean }
  | { type: 'view'; view: GameState['view'] }
  | {
      type: 'fieldMark';
      farm: number;
      job: string;
      bits: number;
      /** the tiles were done from the tractor seat */
      tractor?: boolean;
      /** the tractor type and tool that did them */
      rig?: { tractor: TractorId; tool: ImplId; job: PlotJob };
      /** the hour on the phone's clock when the work was done (the field clock, src/csa); the farm world sends it */
      hour?: number;
    }
  /** put a seed, fertilizer or sprayer on a plot of a farm (another plot with it swaps) */
  | { type: 'plotSet'; farm: number; plot: number; kind: PlotKind; value: string }
  | { type: 'carry'; item: Carry }
  | { type: 'fieldHire' }
  | { type: 'trialNextDay' }
  | { type: 'trialClock'; clock: Trial['clock'] }
  | { type: 'trialHarvest' }
  | { type: 'trialRecipe'; farm: number }
  | { type: 'roundResult'; id: string; right: boolean; tries: number; day: number; hazard?: string }
  /** farm world, after a right call: the fix the player picked (a wrong one costs coins; they pick again) */
  | { type: 'prescribe'; farm: number; day: number; pick: string; right: boolean }
  /** farm world: follow-ups whose day ended undone, by `${farm}:${day}` (they are logged once) */
  | { type: 'followUpMissed'; keys: string[] }
  /** farm world: a before-planting tractor drive finished (its coins and points are worked out here, from the score
      and the farm's best: tractor/sim.ts rewardFor; the screen's own figures are only what it showed) */
  | { type: 'tractorDone'; farm: number; score: number; stars: number; Q: number; coins?: number; points?: number; diesel?: number; co2?: number; clim?: number }
  | { type: 'fs'; phase: FsPhase; at?: 'first' | 'lower'; opened?: boolean; note?: string; page?: number }
  /** the tractor business: open or close it; run a day (the plan is worked out again here); hire the tractor out
      for a day; sign a partner; buy for the fleet */
  | { type: 'biz'; open: boolean; tab?: BizTab }
  | { type: 'bizRun'; bookings: Bookings; route: string[]; drives?: Drives }
  | { type: 'bizHireOut' }
  | { type: 'bizPartner'; id: PartnerId }
  | { type: 'bizBuy'; item: FleetItem }
  /** deliver Campbell's advice to a farm (the farmer's answer is worked out here); ask the Hub Manager for a demo
      plot; sign the PAYG agreement; take a marketplace contract for the day; Sasha's welcome read */
  | { type: 'bizAdvise'; client: string }
  | { type: 'bizDemo'; crop: Crop }
  | { type: 'bizGraduate' }
  | { type: 'bizContract'; id: string; bookings: Bookings }
  | { type: 'bizIntro' }
  /** achievements: claim a badge's reward, every reward waiting, or today's reward for coming back */
  | { type: 'achClaim'; id: string }
  | { type: 'achClaimAll' }
  | { type: 'achDaily' }
  /** the farm opened on a new day (or a new day started while it was open): today's bushes and rocks turn up */
  | { type: 'tidyDay' }
  /** one of today's bushes or rocks cleared in the farm world */
  | { type: 'tidyClear'; id: string }
  /** a Climate Smart Agriculture practice game finished (src/csa): its score, and whether it was today's drill */
  | { type: 'csaDone'; id: CsaId; score: number; daily?: boolean }
  /** My Progress: claim a certification level's reward */
  | { type: 'levelClaim'; id: string }
  /** partners: get a brand's offer (its code is kept in Messages) */
  | { type: 'partnerSave'; id: BrandId }
  /** Partners › Partner with us: tap Interested on a way to partner, or tap again to take it off the shortlist */
  | { type: 'partnerPick'; id: string }
  /** Partners › Open to partner: a partner sends the application form */
  | { type: 'partnerApply'; app: PartnerApplication }
  /** go to a web address (src/route.ts): the screen it names, if the player may go there now */
  | { type: 'route'; path: string }
  | RiskAction
  | EvidenceAction
  /** how a treatment is done (care/treatments.ts) */
  | { type: 'treatChoose'; farm: number; day: number; id: string }
  /** the fix screen: buy the way chosen for a farm's treatment, before doing the work by hand */
  | { type: 'treatBuy'; farm: number; day: number }
  /** water (src/water): buy piped water or a bowser; change the herd; how the farm draws on the shared dam; crop cover */
  | { type: 'waterBuy'; kind: WaterBuyId }
  | { type: 'herdSet'; cows: number; hens: number }
  | { type: 'drawPolicy'; policy: DrawPolicy }
  | { type: 'coverBuy'; plan?: string }
  /** a row's strategy (src/strategy): one option on one dimension; row -1 sets every row of the farm */
  | { type: 'strategySet'; farm: number; row: number; dim: string; option: string }
  /** the animals (src/livestock): a day's job, a fix for a problem, a prevention, the coop, buying or selling */
  | { type: 'animalCare'; id: CareId }
  /** sell the milk and eggs the farm started with (src/livestock: LIFE.larder) */
  | { type: 'animalLarder' }
  | { type: 'animalFix'; issue: IssueId; fix: string }
  | { type: 'animalPrevent'; id: PreventId }
  /** a full check: an early sign dealt with now, planned for a day, or the check finished (`checked` parts of it) */
  | { type: 'checkFix'; subject: SubjectId; id: string }
  | { type: 'checkPlan'; subject: SubjectId; id: string; day: number }
  | { type: 'checkDone'; subject: SubjectId; checked: number; /** the parts in this check (a young maize plant has fewer) */ of?: number }
  | { type: 'coopBuild'; id: CoopId }
  | { type: 'herdBuy'; group: Group; n: number }
  /** theft (src/security): buy a measure; switch a nightly one (the watchman) on or off */
  | { type: 'securityBuy'; id: MeasureId }
  | { type: 'securityHire'; id: MeasureId; on: boolean }
  /** pay a run-down measure's upkeep now, before the next night */
  | { type: 'securityUpkeep'; id: MeasureId }
  /** one job of the evening lock-up (Security › Lock up): it guards tonight */
  | { type: 'securityLock'; id: LockStep }
  /** the cow shed (from day 3) */
  | { type: 'shedBuild'; id: ShedId }
  /** the power system: a part put in (score: how its mini-game went), a load switched, diesel bought */
  | { type: 'powerInstall'; id: PowerStepId; score: number; loads?: LoadId[]; option?: string }
  | { type: 'powerLoad'; id: LoadId; on: boolean }
  | { type: 'powerFuel'; litres: number }
  /** the tractor screen: a section's mini-game done (score 0 to 1) */
  | { type: 'tractorHub'; section: HubSection; score: number; id?: string; litres?: number; label?: string; /** Train: the drill passed (src/tractor/training.ts) */ drill?: string }
  /** the market stall: kg of each produce to sell */
  | { type: 'produceSell'; items: Partial<Record<ProduceId, number>> }
  /** sell at the stall grade by grade: kg of [Grade 1, Grade 2, Grade 3] for each crop */
  | { type: 'produceSellGrades'; picks: GradePicks }
  /** store a crop another way (hermetic bags and the charcoal cooler are bought the first time) */
  | { type: 'storageSet'; food: ProduceId; method: StorageId }
  /** the daily reminder to come back and sell before prices drop */
  | { type: 'produceRemind'; on: boolean }
  /** the market stall: sell what is left of the day's 25 kg by itself when the day ends (the daily sales cycle) */
  | { type: 'produceAuto'; on: boolean }
  /** the restaurant: cook some plates of a dish from the store and sell them */
  | { type: 'restaurantCook'; dish: DishId; plates: number }
  /** the shop floor (src/shop): a customer at the stall paid for their bags (what they asked for and got) and a tip */
  | { type: 'shopSell'; given: Partial<Record<ProduceId, number>>; asked: Partial<Record<ProduceId, number>>; tip: number; name: string }
  /** the shop floor: a restaurant customer paid for their meal (a plate of each dish), less half for the wrong dish,
      and a tip; ask: the dish or the kind of food they asked for, fit: whether the plate fitted it (analytics) */
  | { type: 'shopMeal'; dishes: DishId[]; discount: number; tip: number; name: string; ask?: string; fit?: boolean }
  /** the greenhouse: plant a bed (score: the planting mini-game), water a bed (or every bed: -1), pick a ready bed */
  | { type: 'ghPlant'; bed: number; crop: GhCropId; score: number }
  | { type: 'ghWater'; bed: number }
  | { type: 'ghHarvest'; bed: number; score: number }
  /** the mini forest: take a plant's crop or fell it, after seeing what it does to the climate; or keep it standing */
  | { type: 'forestSell'; id: PlantId; kind: 'crop' | 'fell' }
  | { type: 'forestKeep'; id: PlantId }
  /** the mini forest's planting ground: one young tree a day in the next empty hole */
  | { type: 'forestPlant'; id: SaplingId }
  /** the fish pond: a one-off job of the training, a day's care, and the harvest at plate size */
  | { type: 'fishTask'; id: FishTaskId }
  | { type: 'fishCare'; id: FishCareId }
  | { type: 'fishHarvest' }
  /** fingerlings bought and put in the pond (an empty pond is made ready for them), and a few fish netted for the
      farm gate, once a day like the eggs (src/fish stockFish, netForSale) */
  | { type: 'fishStock'; n: number }
  | { type: 'fishNet' }
  /** the storehouse: make some batches of a product from the store (score: the making mini-game) */
  | { type: 'storeMake'; recipe: RecipeId; batches: number; score: number }
  /** at the shed: a seed, fertilizer or sprayer chosen for every farm that can still take it, then picked up */
  | { type: 'shedChoose'; kind: PlotKind; id: string }
  /** on the 3D farm: a page's action waits for the walk and the work by hand (src/onsite) */
  | { type: 'jobAdd'; job: JobSpec }
  | { type: 'jobStep'; id: number }
  | { type: 'jobDone'; id: number }
  | { type: 'jobDrop'; id: number }
  /** Events › Regions: a relief pack given to a region, paid from the game's money (src/events/regions.ts) */
  | { type: 'give'; region: string; pack: string }
  /** Events › Donate: the player opened an organisation's site (counted, src/events/orgs.ts) */
  | { type: 'orgVisit'; id: string }

/** A morning's news waits for the screen on top to close (it is shown on the farm): opening or closing a screen keeps it. */
export const MORNING_KINDS: Success['kind'][] = ['night', 'day2', 'morning'];
/** One thing inside a screen (a farm check, a climate-smart lesson, a region, a partner's offer): the screen's list
    it sits in, where Back goes when nothing else was open before it. */
export function parentOf(m: Modal): Modal | null {
  if (m.kind === 'checks' && m.subject) return { kind: 'checks' };
  if (m.kind === 'climate' && m.practice) return { kind: 'climate', tab: 'csa' };
  if (m.kind === 'events' && m.region) return { kind: 'events', tab: 'regions' };
  if (m.kind === 'partners' && m.brand) return { kind: 'partners', tab: 'offers' };
  if (m.kind === 'forest' && (m.plant || m.tree)) return { kind: 'forest', tab: m.tab };
  return null;
}

/** Where Back goes after a screen opens. The screen it was opened from goes on the list (Animals → Farm checks), and so
    does a screen's list when one thing in it opens (Farm checks → the water check). The main menu, and another section
    of the same screen, do not: the menu has its own way back, and Back leaves a screen rather than stepping through
    its tabs. Opening a screen already on the list steps back down to it, so Animals → Farm checks → Animals does not
    loop. */
function backAfterOpen(s: GameState, to: Modal): BackStep[] {
  const back = s.back ?? [];
  if (!s.modal || to.kind === 'menu') return [];
  if (s.modal.kind === 'menu') return back;
  const here: BackStep = { modal: s.modal, fromMenu: s.fromMenu };
  if (s.modal.kind === to.kind) {
    if (parentOf(to) && !parentOf(s.modal)) return [...back, here].slice(-8);
    // back to the list from one thing in it
    if (!parentOf(to) && back[back.length - 1]?.modal.kind === to.kind) return back.slice(0, -1);
    return back;
  }
  const at = back.findIndex(b => b.modal.kind === to.kind);
  if (at >= 0) return back.slice(0, at);
  return [...back, here].slice(-8);
}
const morning = (x: Success | null) => (x && MORNING_KINDS.includes(x.kind) ? x : null);

let toastId = 0;
let successId = 0;
export const toast = (text: string) => ({ id: ++toastId, text });
/** Points for each farm rested in a cycle (src/soil): looking after the land is farming too. */
export const REST_POINTS = 30;
const gainXp = (s: GameState, amount: number) => {
  let xp = s.xp + amount;
  let level = s.level;
  while (xp >= 1) {
    xp -= 1;
    level += 1;
  }
  return { xp, level };
};
const fmt = (n: number) => n.toLocaleString('en-US');
/** What changing a herd from one count to another costs: a full price each animal bought, a share back each one sold. */
const herdCost = (from: number, to: number, price: number) => (to > from ? (to - from) * price : -Math.round((from - to) * price * LIFE.price.sellShare));
/** A message's first letter lowered, so names and units like KSh keep their capitals. */
const lowerFirst = (x: string) => x.charAt(0).toLowerCase() + x.slice(1);

/** Every action, then the climate it changed (src/climate/track.ts), then the sound it earned. */
export function reducer(s: GameState, a: Action): GameState {
  // a job done by hand (src/onsite): its action runs now, as itself, so the wallet, climate and badges see it as usual
  if (a.type === 'jobDone') return jobDone(s, a.id);
  let next = play(s, a);
  if (next === s) return s;
  // a screen that something else opened or closed (a sale, a job taken on) starts a fresh way back
  if (a.type !== 'open' && a.type !== 'close' && a.type !== 'route' && next.back?.length && next.modal?.kind !== s.modal?.kind) next = { ...next, back: [] };
  const kind = soundOf(s, next, a);
  // and the sound of the action itself: seed into soil, coins counted, a page turned …
  const act = cueOf(a, s, next, changedState(s, next));
  // an action that finished something counts today as a day played (the streak)
  const tracked = trackFinance(s, trackWallet(s, trackSystems(s, trackEvidence(s, trackAchievements(s, trackLife(s, trackCsa(s, trackWater(s, trackClimate(s, next, a), a), a), a), a, kind !== null), a), a), a));
  return kind || act ? { ...tracked, sfx: { id: ++sfxId, kind, act } } : tracked;
}

let sfxId = 0;

/** When a farm day ends, the savings and investments earn their interest and returns for each day that passed, and a
    Treasury bill whose day has come is paid back into the wallet (written in the wallet as savings, not income). */
function trackFinance(prev: GameState, next: GameState): GameState {
  if (!next.finance) return next;
  const day = lifeOf(next.life).day;
  // money put away for the first time starts earning from today, not from farm day 1
  const f0 = financeOf(next.finance);
  const f = prev.finance ? f0 : { ...f0, settled: Math.max(f0.settled, lifeOf(prev.life).day) };
  if (f !== f0 && day <= f.settled) return { ...next, finance: f };
  if (day <= f.settled) return next;
  const { f: after, paid } = settle(f, day);
  let out: GameState = { ...next, finance: after };
  for (const p of paid) {
    out = { ...out, coins: out.coins + p.amount };
    out = addEntry(out, 'savings', p.label, p.amount, out.coins);
  }
  return out;
}
/** Flows: finishing one of these ends a whole piece of play. */
const FLOWS = new Set<Action['type']>(['checkDone', 'achClaimAll', 'completeSale', 'trialHarvest', 'bizRun', 'bizHireOut', 'bizContract', 'bizGraduate', 'tractorDone']);
/** Actions: finishing one of these is one thing done. Some only count when they earned something (their message). */
const ACTIONS = new Set<Action['type']>(['achClaim', 'achDaily', 'levelClaim', 'partnerSave', 'buy', 'sell', 'bookTraining', 'task', 'finishStep', 'water', 'harvest', 'redeem', 'collect', 'newSeason', 'trialNew', 'trialPlant', 'trialNextDay', 'trialRecipe', 'plotSet', 'bizPartner', 'bizBuy', 'bizDemo', 'tidyClear', 'csaDone', 'animalCare', 'animalLarder', 'animalPrevent', 'checkFix', 'coopBuild', 'shedBuild', 'areaBuild', 'herdBuy', 'securityBuy', 'securityUpkeep', 'securityLock', 'powerInstall', 'powerFuel', 'tractorHub', 'produceSell', 'produceSellGrades', 'storageSet', 'restaurantCook', 'shopSell', 'shopMeal', 'ghPlant', 'ghWater', 'ghHarvest', 'forestPlant', 'forestSell', 'fishTask', 'fishCare', 'fishStock', 'fishNet', 'storeMake', 'shedChoose', 'kakumaGive', 'kakumaGiveStore', 'give']);
const EARNED = new Set<Action['type']>(['roundResult', 'trialCheck', 'fieldMark']);
const FS_ORDER: FsPhase[] = ['create', 'story', 'walk1', 'update', 'review1', 'walkRetry', 'retry', 'walk2', 'review2', 'done'];

/** The sound an action earned: none for a refusal (only a message changes) or a step back. */
function soundOf(s: GameState, next: GameState, a: Action): SfxKind | null {
  const changed = (Object.keys(next) as (keyof GameState)[]).some(k => k !== 'toast' && k !== 'sfx' && k !== 'climate' && next[k] !== s[k]);
  if (!changed) return null;
  if (a.type === 'fs') {
    const from = FS_ORDER.indexOf(s.fs.phase);
    const to = FS_ORDER.indexOf(next.fs.phase);
    if (to <= from) return null;
    // the story told, and the first session done, are whole flows; every other step forward is an action
    return next.fs.phase === 'done' || s.fs.phase === 'story' ? 'flow' : 'action';
  }
  if (FLOWS.has(a.type)) return 'flow';
  // the last bush or rock of the day finishes the whole tidy-up
  if (a.type === 'tidyClear' && (next.tidy?.cleared.length ?? 0) === TIDY_TOTAL) return 'flow';
  // the daily climate-smart drill done is a whole flow
  if (a.type === 'csaDone' && (next.csa?.drill?.days ?? 0) > (s.csa?.drill?.days ?? 0)) return 'flow';
  if (ACTIONS.has(a.type)) return 'action';
  if (a.type === 'prescribe') return a.right ? 'action' : null;
  if (a.type === 'animalFix') return lifeOf(next.life).issues.length < lifeOf(s.life).issues.length ? 'action' : null;
  if (EARNED.has(a.type)) return next.toast && next.toast !== s.toast && !/^(You need|That costs)/.test(next.toast.text) ? 'action' : null;
  return null;
}

/** Something besides the message changed: the action worked. */
function changedState(s: GameState, next: GameState) {
  return (Object.keys(next) as (keyof GameState)[]).some(k => k !== 'toast' && k !== 'sfx' && next[k] !== s[k]);
}

/** The last spot of a job is done: what the page asked for happens now. If it cannot (the money was spent meanwhile),
    the job stays on the list at its last spot, with the reason, so it can be finished later; no points for it. */
function jobDone(s: GameState, id: number): GameState {
  const job = (s.jobs ?? []).find(j => j.id === id);
  if (!job) return s;
  const without = (st: GameState) => (st.jobs ?? []).filter(j => j.id !== id);
  if (!job.then) return { ...s, jobs: without(s), points: s.points + job.points, toast: toast(`${job.title}: done · +${job.points} points`) };
  const after = reducer(s, job.then);
  if (!changedState(s, after)) {
    const jobs = (s.jobs ?? []).map(j => (j.id === id ? { ...j, done: Math.max(0, j.stops.length - 1) } : j));
    return { ...s, jobs, toast: after.toast && after.toast !== s.toast ? after.toast : toast(`${job.title}: not done yet`) };
  }
  return { ...after, jobs: without(after), points: after.points + job.points, toast: toast(`${after.toast && after.toast !== s.toast ? `${after.toast.text} · ` : `${job.title}: done · `}+${job.points} points for the work`) };
}

let jobSeq = 0;
/** A job goes on the list, and the page closes so the farmer can walk to it. */
function addJob(s: GameState, spec: JobSpec): GameState {
  const id = Date.now() * 10 + (jobSeq++ % 10);
  return { ...s, jobs: [...(s.jobs ?? []), { ...spec, id, done: 0 }], modal: null, fromMenu: false, toast: toast(`${spec.title}: walk to ${spec.where}`) };
}

function play(s: GameState, a: Action): GameState {
  // a screen or a job of an area that is not built yet (src/build/areas.ts)
  const unbuilt = areaBlock(s, a);
  if (unbuilt) return { ...s, toast: toast(unbuilt) };
  switch (a.type) {
    case 'climateTick':
      return settleDays(s, s);
    case 'open': {
      // another section of the same screen (a Settings tab, a Shop tab) keeps where Back goes
      const fromMenu = s.modal?.kind === a.modal.kind ? s.fromMenu : s.modal?.kind === 'menu' && a.modal.kind !== 'menu';
      return { ...s, success: morning(s.success), modal: a.modal, fromMenu, back: backAfterOpen(s, a.modal), byAddress: false, plotSelected: false };
    }
    case 'close': {
      // a screen opened from another goes back to it (Farm checks → Animals, a check → the list of checks)
      const back = s.back ?? [];
      const to = back[back.length - 1];
      if (s.modal && s.modal.kind !== 'menu' && to) return { ...s, success: morning(s.success), modal: to.modal, fromMenu: to.fromMenu, back: back.slice(0, -1) };
      // one thing inside a screen, reached by its address: Back goes up to the screen's list (a check → Farm checks)
      const up = s.byAddress && s.modal && parentOf(s.modal);
      if (up) return { ...s, success: morning(s.success), modal: up, byAddress: false };
      // a screen opened from the main menu goes back to the menu
      return s.fromMenu && s.modal && s.modal.kind !== 'menu' ? { ...s, success: morning(s.success), modal: { kind: 'menu' }, fromMenu: false, back: [] } : { ...s, success: morning(s.success), modal: null, fromMenu: false, back: [] };
    }
    case 'ride':
      return { ...s, success: null, modal: null, fromMenu: false, plotSelected: false, roundsOpen: false, roundsTrial: false, roundsView: null, roundsDemo: null, trialsOpen: false, bizOpen: false, worldDemo: null, navSeq: s.navSeq + 1, rideReq: s.rideReq + 1, toast: s.view === 'world' ? s.toast : toast('The tractor is on the 3D farm: switch the farm view in Settings') };
    case 'home':
      return { ...s, success: morning(s.success), modal: null, fromMenu: false, back: [], plotSelected: false, roundsOpen: false, roundsTrial: false, roundsView: null, roundsDemo: null, trialsOpen: false, bizOpen: false, worldDemo: null, navSeq: s.navSeq + 1 };
    case 'selectPlot':
      return { ...s, plotSelected: a.on };
    case 'onboarded':
      return { ...s, onboarded: true };
    case 'buy': {
      if (KEEPS.has(a.id) && s.inventory.includes(a.id)) return { ...s, toast: toast(`You already have a ${a.name.toLowerCase()}`) };
      const gate = lockBlock(s, shopIndex(a.id), a.name);
      if (gate) return { ...s, toast: toast(gate) };
      if (s.coins < a.price) return { ...s, toast: toast(`You need ${money(a.price)} for ${a.name}`) };
      return {
        ...s,
        coins: s.coins - a.price,
        inventory: [...s.inventory, a.id],
        ...gainXp(s, 0.03),
        toast: toast(`Bought ${a.name} for ${money(a.price)}`),
      };
    }
    case 'sell': {
      const left = s.stock[a.id] ?? 0;
      if (left <= 0) return { ...s, toast: toast(`No ${a.name} left to sell`) };
      // a second sale of the same food while the dialog is up adds to it
      const prev = s.success?.kind === 'sale' && s.success.from === 'shop' && s.success.itemId === a.id ? s.success : null;
      return {
        ...s,
        coins: s.coins + a.price,
        stock: { ...s.stock, [a.id]: left - 1 },
        ...gainXp(s, 0.03),
        success: {
          kind: 'sale',
          id: ++successId,
          from: 'shop',
          item: a.name,
          itemId: a.id,
          qty: (prev?.qty ?? 0) + 1,
          price: a.price,
          earned: (prev?.earned ?? 0) + a.price,
          points: 0,
          left: left - 1,
        },
      };
    }
    case 'task': {
      if (s.doneTasks.includes(a.id)) return s;
      if (stepIndex(a.step) !== s.stage) return { ...s, toast: toast(`Finish ${STEPS[Math.min(s.stage, 5)].label} first`) };
      const item = TASK_USES_ITEM[a.id];
      // the plain item, or a partner's branded product that does its job
      const have = item ? itemsFor(item).find(i => s.inventory.includes(i)) : undefined;
      const fromStock = have ? s.inventory.indexOf(have) : -1;
      const cost = fromStock >= 0 ? 0 : a.price;
      if (s.coins < cost) return { ...s, toast: toast(`You need ${money(cost)} for ${a.name}`) };
      const inventory = fromStock >= 0 ? s.inventory.filter((_, i) => i !== fromStock) : s.inventory;
      const tip = TASK_TIPS[a.id] ?? `${a.name} done`;
      // an item bought in the shop was paid for then: it still counts in this season's costs when it is used
      const spent = have ? shopPrice(have) : cost;
      return {
        ...s,
        coins: s.coins - cost,
        seasonSpend: s.seasonSpend + spent,
        inventory,
        water: s.water + (a.water ?? 0),
        doneTasks: [...s.doneTasks, a.id],
        ...gainXp(s, 0.05),
        toast: toast(fromStock >= 0 ? `Used your ${a.name} from the shop · ${tip}` : tip),
      };
    }
    case 'finishStep': {
      const i = stepIndex(a.step);
      if (i !== s.stage) return s;
      const score = stepScore(s, a.step);
      const meta = STEP_META[a.step];
      const next = STEPS[i + 1];
      const stepScores = { ...s.stepScores, [a.step]: score };
      if (a.step === 'harvest') {
        return { ...s, stepScores, modal: { kind: 'timing' } };
      }
      const msg =
        score === 0
          ? `${STEPS[i].label} skipped · your crop will suffer`
          : `${STEPS[i].label} done · ${meta.days} days pass · next: ${next.label}`;
      return {
        ...s,
        stepScores,
        stage: i + 1,
        day: s.day + meta.days,
        points: s.points + Math.round(100 * score),
        ...gainXp(s, 0.2 * score),
        modal: { kind: 'steps', step: next.id },
        toast: toast(msg),
      };
    }
    case 'water':
      return { ...s, water: s.water + a.litres / 1000, toast: toast(`Saved a plan of ${fmt(a.litres)} L/m²`) };
    case 'chooseHarvest':
      return { ...s, harvestChoice: a.choice };
    case 'harvest': {
      if (s.stage !== stepIndex('harvest')) return s;
      const stepScores = { ...s.stepScores, harvest: s.stepScores.harvest ?? stepScore(s, 'harvest') };
      const next = { ...s, stepScores };
      const { bags, quality } = expectedHarvest(next, s.harvestChoice);
      const extra = s.harvestChoice === 'wait2' ? 2 : s.harvestChoice === 'week' ? 7 : 0;
      return {
        ...next,
        harvested: { bags, quality },
        stage: SELLING,
        day: s.day + extra,
        ...gainXp(s, 0.3),
        modal: { kind: 'sale' },
        toast: toast(`Harvested ${bags} bags of maize · quality ${quality}/5`),
      };
    }
    case 'prices':
      return { ...s, prices: a.prices };
    case 'storage': {
      if (a.id === s.storage) return s;
      const from = STORAGE_OPTIONS.find(o => o.id === s.storage);
      const to = STORAGE_OPTIONS.find(o => o.id === a.id);
      if (!to) return s;
      const gate = idBlock(s, STORAGE_OPTIONS, a.id);
      if (gate) return { ...s, toast: toast(gate) };
      const next = { ...s, storage: a.id };
      // a move to storage that loses less is an upgrade: a dialog says what it changes, unless it was turned off
      if (!from || to.loss >= from.loss || s.settings.upgradeNotes === false || s.stage !== SELLING || !s.harvested) return next;
      const before = saleQuote(s, null);
      const after = saleQuote(next, null);
      return {
        ...next,
        success: { kind: 'storage', id: ++successId, from: from.id, to: to.id, saved: before.lost - after.lost, extra: after.costs - before.costs },
      };
    }
    case 'process':
      return { ...s, processId: a.id };
    case 'completeSale': {
      if (s.stage !== SELLING || !s.harvested) return s;
      const q = saleQuote(s, a.processId);
      const result: SeasonResult = {
        season: s.season,
        health: finalHealth(s),
        stepScores: s.stepScores,
        choice: s.harvestChoice,
        bagsHarvested: s.harvested.bags,
        bagsSold: q.bagsSold,
        quality: s.harvested.quality,
        storage: s.storage,
        processId: a.processId,
        revenue: q.revenue,
        spend: s.seasonSpend,
        profit: q.revenue - s.seasonSpend,
        days: s.day,
      };
      const history = [...s.history, result];
      // the season results open underneath: the sale dialog is read first, then closed onto them
      return {
        ...s,
        coins: s.coins + q.revenue,
        points: s.points + q.bagsSold * 5,
        stage: SOLD,
        history,
        farmView: history.length - 1,
        ...gainXp(s, 0.5),
        modal: { kind: 'outcome' },
        success: {
          kind: 'sale',
          id: ++successId,
          from: 'season',
          item: 'Maize',
          qty: q.bagsSold,
          price: q.price,
          earned: q.revenue,
          points: q.bagsSold * 5,
          at: q.at,
          lost: q.lost + q.stolen,
          process: a.processId,
          costs: q.costs,
          quality: s.harvested.quality,
        },
      };
    }
    case 'newSeason':
      return {
        ...s,
        ...freshSeason,
        season: s.season + 1,
        modal: { kind: 'steps', step: 'landprep' },
        toast: toast(`Season ${s.season + 1} started · prepare your land`),
      };
    case 'redeem': {
      const r = REWARDS.find(x => x.id === a.id)!;
      if (s.redeemed.includes(a.id)) return s;
      if (s.points < r.cost) return { ...s, toast: toast(`You need ${fmt(r.cost - s.points)} more points for ${r.name}`) };
      return { ...s, points: s.points - r.cost, redeemed: [...s.redeemed, a.id], toast: toast(`${r.name} saved to your vouchers`) };
    }
    case 'farm':
      return { ...s, farmView: a.index };
    case 'collect':
      if (s.collectedDay[a.id] === today()) return s;
      return {
        ...s,
        collectedDay: { ...s.collectedDay, [a.id]: today() },
        coins: s.coins + a.coins,
        ...gainXp(s, 0.03),
        toast: toast(a.text),
      };
    case 'basicsRead':
      return (s.basics ?? []).includes(a.lesson) ? s : { ...s, basics: [...(s.basics ?? []), a.lesson] };
    case 'toast':
      return { ...s, toast: toast(a.text) };
    case 'dismissSuccess':
      return s.success ? { ...s, success: null } : s;
    case 'loanAsk':
      return { ...s, loan: { ...(s.loan ?? DEFAULT_LOAN), ...a.ask } };
    case 'bookTraining': {
      const c = courseOf(a.id);
      if (!c) return s;
      const booked = s.trainings ?? [];
      if (booked.some(b => b.id === a.id)) return s;
      if (s.coins < c.price) return { ...s, toast: toast(`You need ${money(c.price)} for ${c.title}`) };
      const date = courseDate(c, today());
      const ref = bookingRef(c, date);
      return {
        ...s,
        coins: s.coins - c.price,
        trainings: [...booked, { id: c.id, date, ref }],
        ...gainXp(s, 0.05),
        note: `Training on ${dayText(date)}, ${c.time}: ${c.title} at ${c.place} · ref ${ref}`,
        success: { kind: 'training', id: ++successId, course: c.id, date, ref, price: c.price },
      };
    }
    case 'tick':
      return { ...s, playSeconds: s.playSeconds + a.seconds };
    case 'picker':
      return { ...s, showPicker: a.on };
    case 'reset':
      return { ...s, ...a.state };
    case 'farmer':
      return { ...s, farmer: { name: a.name, look: a.look } };
    case 'settings':
      return { ...s, settings: { ...s.settings, ...a.patch } };
    case 'rounds':
      return {
        ...s,
        // closing the checks of the six farms goes back to the six farms
        trialsOpen: !a.open && s.roundsTrial ? true : a.open ? false : s.trialsOpen,
        roundsTrial: a.open ? !!a.trial : false,
        roundsOpen: a.open,
        roundsView: a.open ? (a.view ?? null) : null,
        roundsDemo: a.open ? (a.demo ?? null) : null,
        // the crops stay for 21 real days from the first time the rounds are opened
        rounds: a.open && s.rounds.start === null ? { ...s.rounds, start: dayNumber() } : s.rounds,
        // closed again after being opened from the main menu: back to the menu
        modal: !a.open && s.fromMenu && !s.roundsTrial ? { kind: 'menu' } : null,
        fromMenu: a.open ? s.modal?.kind === 'menu' || (s.fromMenu && !!a.trial) : !!s.fromMenu && s.roundsTrial,
        plotSelected: false,
      };
    case 'roundResult': {
      // every farm is a new situation each day, so results (and the points) start again at midnight
      const today = s.rounds.day === a.day ? s.rounds.done : {};
      const before = today[a.id];
      // points are paid once per farm per day, the first time it is read right
      const earned = a.right && !before?.right ? (a.tries === 1 ? ROUND_POINTS.first : ROUND_POINTS.second) : 0;
      const record: RoundRecord = before?.right ? before : { right: a.right, tries: a.tries };
      const done = { ...today, [a.id]: record };
      const total = FARMS.filter(r => done[r.id]?.right).length;
      return {
        ...s,
        rounds: { ...s.rounds, day: a.day, done },
        points: s.points + earned,
        ...gainXp(s, a.right ? 0.06 : 0.01),
        toast: earned ? toast(`Read right · +${earned} points · ${total} of ${FARMS.length} beds`) : s.toast,
      };
    }
    case 'trials':
      return {
        ...s,
        trialsOpen: a.open,
        trialsTab: a.open ? (a.tab ?? 'farms') : undefined,
        roundsOpen: false,
        roundsTrial: false,
        // closed again after being opened from the main menu: back to the menu
        modal: !a.open && s.fromMenu ? { kind: 'menu' } : null,
        fromMenu: a.open ? s.modal?.kind === 'menu' || s.fromMenu : false,
        plotSelected: false,
      };
    case 'trialNew': {
      if (s.trial && s.trial.phase !== 'done') return s;
      const guided = s.trialHistory.length === 0;
      const made = newTrial(s.trialHistory.length + 1, guided, s.recipe ?? COMMON_PLAN, s.starter ?? 'maize');
      // the seed, fertilizer and sprayer last chosen at the shed go on every farm
      const trial = s.prefs ? { ...made, plots: made.plots?.map(rows => rows.map(r => ({ ...r, ...s.prefs }) as typeof r)) } : made;
      if (!guided) return { ...s, trial };
      // the first planting period starts at once, with no plan to make: maize on Farm 1 (to clear, then plant) and
      // sukuma wiki on Farm 2 (cleared, ready to plant)
      const cost = Math.min(s.coins, trialCost(trial));
      return {
        ...s,
        coins: s.coins - cost,
        trial: { ...trial, phase: 'growing', clock: 'fast', planted: dayNumber(), day: 1, soil: soilOf(s.soil).health.slice(0, trial.plans.length) },
        field: emptyField(trial.cycle),
        // still to pick the starter plant: its pop-up comes first, and says what is planted
        toast: s.starter ? toast(`Your first planting: ${CROP_WORDS[s.starter].name} on Farm 1, ${greens()} on Farm 2 · −${money(cost)}`) : null,
      };
    }
    case 'starter': {
      // picked once, on walking into the farm: it grows on Farm 1 of the first planting period, if nothing is sown there yet
      if (s.starter || !isStarter(a.crop)) return s;
      const t = s.trial;
      const fresh = !!t && t.guided && t.cycle === 1 && t.phase !== 'done' && !doneMask(s.field, t.cycle, 0, 'sow');
      const trial = fresh ? { ...t, crops: [a.crop, ...(t.crops ?? ['maize', 'kale']).slice(1)] } : t;
      return {
        ...s,
        starter: a.crop,
        trial,
        toast: toast(fresh ? `Your first planting: ${CROP_WORDS[a.crop].name} on Farm 1, ${greens()} on Farm 2` : `Your starter plant: ${CROP_WORDS[a.crop].name}`),
      };
    }
    case 'raidOver':
      return s.raid === 'coming' ? { ...s, raid: 'over', areas: [] } : s;
    case 'areaBuild': {
      if (isBuilt(s, a.id)) return s;
      const area = areaOf(a.id);
      if (s.coins < area.price) return { ...s, toast: toast(`You need ${money(area.price)} to build the ${area.name.toLowerCase()} and have ${money(s.coins)}`) };
      const areas = [...builtAreas(s), a.id];
      const whole = areas.length === AREA_IDS.length;
      return {
        ...s,
        coins: s.coins - area.price,
        points: s.points + BUILD_POINTS,
        areas,
        ...gainXp(s, 0.1),
        toast: toast(whole ? `${area.name} built. Your whole farm stands again! · +${BUILD_POINTS} points` : `${area.name} built · ${areas.length} of ${AREA_IDS.length} areas · +${BUILD_POINTS} points`),
      };
    }
    case 'trialPlan': {
      const t = s.trial;
      if (!t || t.phase !== 'plan' || (t.guided && a.farm === 0)) return s;
      const locked = planOptionBlock(s, a.key, a.value);
      if (locked) return { ...s, toast: toast(locked) };
      const plans = t.plans.map((p, i) => (i === a.farm ? setChoice(p, a.key, a.value) : p));
      return { ...s, trial: { ...t, plans } };
    }
    case 'trialSuggest': {
      const t = s.trial;
      if (!t || t.phase !== 'plan') return s;
      return { ...s, trial: { ...t, plans: suggestPlans(t.plans[0], t.plans.length, Math.floor(Math.random() * 7), (key, id) => planOptionOpen(s, key, id)) } };
    }
    case 'trialRest': {
      const t = s.trial;
      if (!t || t.phase !== 'plan' || t.guided || a.farm < 0 || a.farm >= t.plans.length) return s;
      const rest = t.plans.map((_, i) => (i === a.farm ? a.rest : t.rest?.[i] ?? null));
      if (rest.every(Boolean)) return { ...s, toast: toast('Plant at least one farm: the family needs a harvest.') };
      return { ...s, trial: { ...t, rest: rest.some(Boolean) ? rest : undefined } };
    }
    case 'trialPlant': {
      const t = s.trial;
      if (!t || t.phase !== 'plan') return s;
      const problem = planProblem(t, s.coins);
      if (problem) return { ...s, toast: toast(problem) };
      const cost = trialCost(t);
      return {
        ...s,
        coins: s.coins - cost,
        // scheduled care (weeding, the stalk-borer spray, the top-dress) from the second cycle, when the farms are worked
        // in the farm world: the six farms screen has no field work to do it with
        trial: {
          ...t,
          phase: 'growing',
          clock: a.clock,
          planted: dayNumber(),
          day: 1,
          // the soil each farm has at planting sets a share of its harvest (src/soil)
          soil: soilOf(s.soil).health.slice(0, t.plans.length),
          ...(!t.guided && s.view === 'world' ? { routine: [] } : {}),
        },
        field: emptyField(t.cycle),
        ...gainXp(s, 0.1),
        toast: toast(
          `${s.view === 'world' ? `${plantedFarms(t).length} farm plans paid: ${money(cost)} · now get them planted` : `${plantedFarms(t).length} farms planted for ${money(cost)} · day 1: check every farm`}${
            plantedFarms(t).length < t.plans.length ? ` · ${t.plans.length - plantedFarms(t).length} resting` : ''
          }`,
        ),
      };
    }
    case 'trialCheck': {
      const t = s.trial;
      if (!t || t.phase !== 'growing' || a.day < 1 || a.day > CHECK_DAYS) return s;
      const key = checkKey(a.farm, a.day);
      const before = t.checks[key];
      if (before?.right) return s;
      const h = hazardFor(t, a.farm, a.day);
      const p = t.plans[a.farm];
      const fix = a.right && canTreat(h, p) ? DAMAGE[h].treat : 0;
      // in the farm world the treatment is done by hand afterwards (fieldMark), and paid for then
      const dry = h === 'drought' && tankOf(s.tank).level < WATER.droughtTreat;
      const paid = !a.physical && fix > 0 && s.coins >= fix && !dry;
      const earned = a.right ? (a.tries === 1 ? ROUND_POINTS.first : ROUND_POINTS.second) : 0;
      const treatments = t.treatments.map((n, i) => (i === a.farm && paid ? n + fix : n));
      return {
        ...s,
        coins: s.coins - (paid ? fix : 0),
        points: s.points + earned,
        trial: { ...t, checks: { ...t.checks, [key]: { right: a.right, tries: a.tries, treated: paid } }, treatments },
        ...gainXp(s, a.right ? 0.06 : 0.01),
        toast: earned
          ? toast(`Read right · +${earned} points${paid ? ` · treated for ${money(fix)}` : dry && !a.physical ? ' · not watered: the tank is too low (buy water in Water)' : !a.physical && fix > 0 ? ` · not treated: it costs ${money(fix)} and you have ${money(s.coins)}` : ''}`)
          : s.toast,
      };
    }
    case 'trialNextDay': {
      const t = s.trial;
      if (!t || t.phase !== 'growing' || t.clock !== 'fast') return s;
      const day = currentDay(t, dayNumber());
      if (day > CHECK_DAYS) return s;
      const unchecked = t.plans.findIndex((_, i) => !isResting(t, i) && !t.checks[checkKey(i, day)]);
      if (unchecked >= 0) return { ...s, toast: toast(`Check ${farmName(unchecked)} first`) };
      return { ...s, trial: { ...t, day: day + 1 }, toast: toast(day + 1 > CHECK_DAYS ? 'Harvest time on every farm' : `Day ${day + 1} of ${CHECK_DAYS}`) };
    }
    case 'trialClock': {
      const t = s.trial;
      if (!t || t.phase !== 'growing') return s;
      return { ...s, trial: { ...t, clock: a.clock, day: currentDay(t, dayNumber()), planted: a.clock === 'daily' ? dayNumber() - currentDay(t, dayNumber()) + 1 : t.planted } };
    }
    case 'trialHarvest': {
      const t = s.trial;
      if (!t || t.phase !== 'growing' || currentDay(t, dayNumber()) <= CHECK_DAYS) return s;
      // thieves took a share of some farms' cobs from the field before the harvest (src/security)
      const theft = harvestLessTheft(t.plans.map((_, i) => harvestFarm(t, i)), cropsTaken(s, t.cycle));
      const results = theft.results;
      const income = results.reduce((n, r) => n + r.income, 0);
      const why = explain(t, results);
      const summary: TrialSummary = { cycle: t.cycle, farms: t.plans.length, best: why.best, bags: results.map(r => r.bags), profit: results.map(r => r.profit) };
      // the soil after the cycle: cropped farms lose some, resting farms come back (src/soil); points for each rest
      const soil = soilAfter(s.soil, t, soilCare(s.csa));
      const rested = t.plans.length - plantedFarms(t).length;
      const pts = 50 * plantedFarms(t).length + REST_POINTS * rested;
      return {
        ...s,
        coins: s.coins + income,
        points: s.points + pts,
        trial: { ...t, phase: 'done', results },
        trialHistory: [...s.trialHistory, summary],
        soil,
        ...gainXp(s, 0.4),
        toast: toast(
          `Harvest sold for ${money(income)} · +${pts} points${rested ? ` · ${rested} farm${rested === 1 ? '' : 's'} rested: soil up` : ''}${theft.bags ? ` · ${theft.bags} bags were stolen from the field (${money(theft.value)})` : ''}`,
        ),
      };
    }
    case 'view':
      // switched from Settings: stay in Settings
      return { ...s, view: a.view, viewPicked: true, modal: s.modal?.kind === 'settings' ? s.modal : null };
    case 'carry':
      return s.field.carry === a.item ? s : { ...s, field: { ...s.field, carry: a.item } };
    case 'fieldHire': {
      const t = s.trial;
      if (!t) return s;
      const f = s.field.cycle === t.cycle ? s.field : emptyField(t.cycle);
      return { ...s, field: { ...f, hired: true } };
    }
    case 'fieldMark': {
      if (!s.trial || s.trial.phase !== 'growing') return s;
      const t0 = s.trial;
      const f = s.field.cycle === t0.cycle ? s.field : emptyField(t0.cycle);
      const key = `${a.farm}:${a.job}`;
      const before = f.marks[key] ?? 0;
      // the tractor's first work on a farm and job: its fuel is paid, and its type and tool are noted for the results
      let t = s.trial;
      let fuel = 0;
      const bits = a.bits;
      if (a.rig && bits & ~before) {
        const rows = plotsOf(t, a.farm);
        const here = rows[0];
        if (!here.tools?.[a.rig.job]) {
          fuel = Math.min(s.coins, TRACTOR_PLOT[a.rig.tractor].fuel);
          let next = rows.map((r, i) => (i === 0 ? { ...r, tractor: r.tractor ?? a.rig!.tractor, tools: { ...(r.tools ?? {}), [a.rig!.job]: a.rig!.tool } } : r));
          // spraying from the seat is the boom sprayer's work
          if ((a.rig.job === 'spray' || a.rig.job === 'borer') && here.sprayer !== 'boom') next = setPlotInput(next, 'sprayer', 0, 'boom');
          const plots = t.plans.map((_, i) => (i === a.farm ? next : plotsOf(t!, i)));
          const spent = t.plans.map((_, i) => (t!.fuel?.[i] ?? 0) + (i === a.farm ? fuel : 0));
          t = { ...t, plots, fuel: spent };
        }
      }
      const after = before | bits;
      if (after === before) return s;
      // what the tractor claimed is saved, and its fuel paid, along with the work
      const s1: GameState = t === s.trial ? s : { ...s, trial: t, coins: s.coins - fuel };
      let marked: Field = { ...f, marks: { ...f.marks, [key]: after } };
      // extra points for using a tractor: a farm's job finished from the seat, once per farm and job
      let bonus = 0;
      if (a.tractor && a.rig) {
        // only plots this pass newly did count as done from the seat
        const seat = (f.byTractor?.[key] ?? 0) | (bits & ~before);
        marked = { ...marked, byTractor: { ...(f.byTractor ?? {}), [key]: seat } };
        if (after === FULL && seat === FULL && !(f.bonus ?? []).includes(key)) {
          bonus = TRACTOR_BONUS.perJob;
          marked = { ...marked, bonus: [...(f.bonus ?? []), key] };
        }
      }
      // put down what is carried once no job left today needs it
      const putDown = (tr: Trial) => (carryNeeded(marked, tr, currentDay(tr, dayNumber())) ? marked : { ...marked, carry: null });
      let field = putDown(t);
      // a treatment done by hand counts (and is paid for) once its last tile is done
      if (/^t\d$/.test(a.job)) {
        const day = Number(a.job.slice(1));
        const pending = treatLeft(f, t, a.farm, day);
        if (pending && (after & pending.need) === pending.need) {
          // bought at the fix screen already: the work costs nothing more
          const bought = t.checks[checkKey(a.farm, day)]?.paid !== undefined;
          const cost = bought ? 0 : treatCostFor(t, a.farm, day, pending.hazard);
          // a drought watered by hand needs the water in the tank (src/water)
          if (pending.hazard === 'drought') {
            const need = treatmentOf('drought', t.checks[checkKey(a.farm, day)]?.treatment)?.water ?? WATER.droughtTreat;
            if (tankOf(s1.tank).level < need) return { ...s1, toast: toast(`The tank has ${fmt(Math.round(tankOf(s1.tank).level))} L: watering ${farmName(a.farm)} needs ${fmt(need)} L. Buy water in Water first.`) };
          }
          // not enough coins: the last of the work waits (marking it done would leave the treatment unpaid and undone for good)
          if (s1.coins < cost) return { ...s1, toast: toast(`You need ${money(cost)} to treat ${farmName(a.farm)}`) };
          const ck = checkKey(a.farm, day);
          // the care that has to be done again a day or two later (only inside the six check days)
          const fu = FOLLOW_UP[pending.hazard];
          const due = fu && day + fu.afterDays <= CHECK_DAYS ? day + fu.afterDays : 0;
          const followUps = (t.followUps ?? []).filter(u => !(u.farm === a.farm && u.day === due));
          if (fu && due) followUps.push({ farm: a.farm, day: due, job: fu.job, hazard: pending.hazard, done: false });
          const trial: Trial = {
            ...t,
            checks: { ...t.checks, [ck]: { ...t.checks[ck], treated: true } },
            treatments: t.treatments.map((n, i) => (i === a.farm ? n + cost : n)),
            ...(fu && due ? { followUps } : {}),
          };
          field = putDown(trial);
          return {
            ...s1,
            field,
            coins: s1.coins - cost,
            trial,
            ...gainXp(s1, 0.03),
            toast: toast(`${farmName(a.farm)} treated${cost ? ` · −${money(cost)}` : ''} · damage stopped${due ? ` · come back on day ${due}` : ''}`),
          };
        }
      }
      // follow-up care counts once its last tile is done
      if (/^f\d$/.test(a.job)) {
        const day = Number(a.job.slice(1));
        const pending = followUpLeft(f, t, a.farm, day);
        if (pending && (after & pending.need) === pending.need) {
          const trial: Trial = { ...t, followUps: (t.followUps ?? []).map(u => (u === pending.follow ? { ...u, done: true } : u)) };
          field = putDown(trial);
          return { ...s1, field, trial, ...gainXp(s1, 0.03), toast: toast(`${farmName(a.farm)}: follow-up done · the problem stays away`) };
        }
      }
      // scheduled care counts once its last plot is done
      const due = routineLeft(f, t, a.farm, currentDay(t, dayNumber())).find(r => r.key === a.job);
      if (due && (after & due.need) === due.need) {
        const trial: Trial = { ...t, routine: [...(t.routine ?? []), `${a.farm}:${due.job}`] };
        field = putDown(trial);
        const points = ROUTINE_POINTS + bonus;
        return { ...s1, field, trial, points: s1.points + points, ...gainXp(s1, 0.03), toast: toast(`${farmName(a.farm)} ${ROUTINE[due.job].done} · +${points} points`) };
      }
      if (bonus) return { ...s1, field, points: s1.points + bonus, ...gainXp(s1, 0.02), toast: toast(`Tractor bonus · +${bonus} points · ${farmName(a.farm)} done by tractor${fuel ? ` · −${money(fuel)} of fuel` : ''}`) };
      if (fuel && a.rig) return { ...s1, field, toast: toast(`${farmName(a.farm)}: the ${tractorName(a.rig.tractor).toLowerCase()} tractor's ${toolName(a.rig.tool).toLowerCase()} at work · −${money(fuel)} of fuel`) };
      return { ...s1, field };
    }
    case 'plotSet': {
      const t = s.trial;
      if (!t || t.phase === 'done') return s;
      const rows = plotsOf(t, a.farm);
      const gate = idBlock(s, OPTIONS[a.kind], a.value);
      if (gate && rows[a.plot]?.[a.kind] !== a.value) return { ...s, toast: toast(gate) };
      const next = setPlotInput(rows, a.kind, a.plot, a.value);
      if (rows[a.plot][a.kind] === next[a.plot][a.kind]) return s;
      // a plot already sown, spread or sprayed keeps what it has
      if (t.phase === 'growing') {
        const f = s.field.cycle === t.cycle ? s.field : emptyField(t.cycle);
        const moved = next.map((r, i) => (r[a.kind] !== rows[i][a.kind] ? i : -1)).filter(i => i >= 0);
        const stuck = moved.find(i => plotLocked(f, t, a.farm, i, a.kind));
        if (stuck !== undefined) return { ...s, toast: toast(`${farmName(a.farm)} is already ${plotLocked(f, t, a.farm, stuck, a.kind)!.toLowerCase()}: it keeps its ${a.kind === 'fert' ? 'fertilizer' : a.kind}`) };
      }
      const plots = t.plans.map((_, i) => (i === a.farm ? next : plotsOf(t, i)));
      // once the farms are paid for, a change of seed or fertilizer is paid (or refunded) at once
      const delta = t.phase === 'growing' && a.kind !== 'sprayer' ? next.reduce((n, r, i) => n + plotCost(a.kind, r[a.kind] as string) - plotCost(a.kind, rows[i][a.kind] as string), 0) : 0;
      if (delta > s.coins) return { ...s, toast: toast(`That costs ${money(delta)} more and you have ${money(s.coins)}`) };
      return { ...s, coins: s.coins - delta, trial: { ...t, plots } };
    }
    case 'prescribe': {
      const t = s.trial;
      if (!t || t.phase !== 'growing') return s;
      const ck = checkKey(a.farm, a.day);
      const rec = t.checks[ck];
      if (!rec?.right || rec.fix) return s;
      if (a.right) return { ...s, trial: { ...t, checks: { ...t.checks, [ck]: { ...rec, fix: a.pick } } }, ...gainXp(s, 0.02) };
      // a wrong fix: the money is spent and the problem stays (what the player has, if less)
      const cost = Math.min(s.coins, WRONG_FIX_COST[hazardFor(t, a.farm, a.day)] ?? 0);
      return {
        ...s,
        coins: s.coins - cost,
        trial: { ...t, checks: { ...t.checks, [ck]: { ...rec, wrongFixes: (rec.wrongFixes ?? 0) + 1 } }, treatments: t.treatments.map((n, i) => (i === a.farm ? n + cost : n)) },
      };
    }
    case 'followUpMissed': {
      const t = s.trial;
      if (!t?.followUps) return s;
      const followUps = t.followUps.map(u => (a.keys.includes(`${u.farm}:${u.day}`) ? { ...u, missed: true } : u));
      return { ...s, trial: { ...t, followUps } };
    }
    case 'tractorDone': {
      const t = s.trial;
      if (!t) return s;
      const before = t.tractor?.[a.farm];
      // the pay is worked out against the best on file (TRACTOR_REWARD): a retry pays only for beating it
      const pay = rewardFor(a, before ?? null);
      const best = {
        stars: Math.max(before?.stars ?? 0, a.stars),
        score: Math.max(before?.score ?? 0, a.score),
        Q: Math.max(before?.Q ?? 0, a.Q),
        tries: (before?.tries ?? 0) + 1,
      };
      return {
        ...s,
        coins: s.coins + pay.coins,
        points: s.points + pay.points,
        trial: { ...t, tractor: { ...(t.tractor ?? {}), [a.farm]: best } },
        ...gainXp(s, 0.05 + 0.05 * a.stars),
      };
    }
    case 'trialRecipe': {
      const t = s.trial;
      if (!t) return s;
      return { ...s, recipe: t.plans[a.farm], toast: toast(`${farmName(a.farm)}'s plan is your recipe: the next cycle starts from it`) };
    }
    case 'fs':
      return {
        ...s,
        // walking onto the farm after the harvest review: the pen and the coop stand empty, the animals to buy there
        ...(a.phase === 'done' && s.fs.phase !== 'done' ? { tank: emptyHerd(tankOf(s.tank)) } : {}),
        // and on the 3D farm it is only partly built, with the locusts on their way (src/world/raid.ts)
        ...(a.phase === 'done' && s.fs.phase !== 'done' && s.view === 'world' ? { areas: [...BEFORE_RAID], raid: 'coming' as const } : {}),
        fs: { phase: a.phase, at: a.at ?? s.fs.at, opened: a.opened ?? s.fs.opened, page: a.page ?? s.fs.page ?? 0 },
        note: a.note ?? s.note,
        // passing the first review completes onboarding, so it never repeats
        onboarded: s.onboarded || a.phase === 'walk2',
      };
    case 'route': {
      const next = routeTo(s, a.path).reduce(play, s);
      return next.modal && next.modal !== s.modal && !next.back?.length && parentOf(next.modal) ? { ...next, byAddress: true } : next;
    }
    case 'biz':
      return {
        ...s,
        bizOpen: a.open,
        bizTab: a.open ? (a.tab ?? (s.bizOpen ? s.bizTab : undefined) ?? 'today') : undefined,
        biz: bizOf(s.biz),
        roundsOpen: false,
        roundsTrial: false,
        trialsOpen: false,
        modal: !a.open && s.fromMenu ? { kind: 'menu' } : null,
        fromMenu: a.open ? s.modal?.kind === 'menu' || s.fromMenu : false,
        plotSelected: false,
      };
    case 'bizRun': {
      const b = bizOf(s.biz);
      const requests = requestsFor(b);
      const plan = planDay(b, requests, a.bookings, a.route, a.drives ?? {}, farmSignal(s));
      if (plan.problem) return { ...s, toast: toast(plan.problem) };
      const { biz, result } = runDay(b, plan, activitiesDone(requests, a.bookings, plan));
      const helped = result.farmers + result.partnerFarmers;
      return { ...s, biz, points: s.points + result.points, ...gainXp(s, 0.02 * helped) };
    }
    case 'bizHireOut': {
      const b = bizOf(s.biz);
      if (!b.partners.includes('county')) return s;
      return { ...s, biz: hireOutDay(b, requestsFor(b).length).biz };
    }
    case 'bizContract': {
      const b = bizOf(s.biz);
      const offer = offersFor(b).find(o => o.id === a.id);
      if (!offer) return { ...s, toast: toast('That contract has gone.') };
      const { biz, result } = contractDay(b, offer, requestsFor(b), a.bookings);
      return { ...s, biz, points: s.points + result.points, ...gainXp(s, 0.02 * result.partnerFarmers) };
    }
    case 'bizPartner': {
      const b = bizOf(s.biz);
      const block = partnerBlock(b, a.id);
      if (block) return { ...s, toast: toast(`${partnerOf(a.id).name}: ${lowerFirst(block)}`) };
      return { ...s, biz: { ...b, cash: b.cash - partnerOf(a.id).fee, partners: [...b.partners, a.id] }, toast: toast(`Signed with ${partnerOf(a.id).name}`) };
    }
    case 'bizBuy': {
      const b = bizOf(s.biz);
      const block = shopBlock(b, a.item);
      const item = SHOP.find(x => x.id === a.item)!;
      if (block) return { ...s, toast: toast(`${item.name}: ${lowerFirst(block)}`) };
      const next = a.item === 'large' ? { ...b, tractor: 'large' as const } : { ...b, tools: [...b.tools, a.item] };
      return { ...s, biz: { ...next, cash: b.cash - item.price }, toast: toast(`Bought: ${item.name}`) };
    }
    case 'bizAdvise': {
      const b = bizOf(s.biz);
      if (a.client in b.advised) return s;
      const scan = scanFarm(b, a.client, requestsFor(b));
      if (!scan.rec) return s;
      const yes = farmerAccepts(b, scan);
      const biz: Biz = { ...b, advised: { ...b.advised, [a.client]: yes }, extra: yes ? [...b.extra, scan.rec.key] : b.extra };
      return { ...s, biz, ...(yes ? gainXp(s, 0.01) : {}) };
    }
    case 'bizDemo': {
      const b = bizOf(s.biz);
      if (b.demos.includes(a.crop)) return s;
      if (b.demos.length >= demoSlots(b)) return { ...s, toast: toast(`The Hub Manager runs one demo plot a level: ${b.demos.length} already.`) };
      return { ...s, biz: { ...b, demos: [...b.demos, a.crop] }, toast: toast('The Hub Manager is planting the demo plot.') };
    }
    case 'bizGraduate': {
      const b = bizOf(s.biz);
      const g = graduation(b);
      if (!g?.due) return s;
      return { ...s, biz: { ...b, owned: [...b.owned, { hp: g.tier.hp as 45 | 75, price: g.tier.price, paid: 0, since: b.day, warn: 0 }], tractor: g.tier.tractor }, ...gainXp(s, 0.5), points: s.points + PAYG.tiers.indexOf(g.tier) * 100 + 200 };
    }
    case 'bizIntro':
      return { ...s, biz: { ...bizOf(s.biz), intro: true } };
    case 'achClaim': {
      const ach = achOfSave(s.ach);
      const w = ach.won[a.id];
      const x = achOf(a.id);
      if (!w || w.claimed || !x) return s;
      return {
        ...s,
        ach: { ...ach, won: { ...ach.won, [a.id]: { ...w, claimed: true } } },
        points: s.points + x.points,
        coins: s.coins + (x.coins ?? 0),
        toast: toast(`${x.name}: +${x.points} points${x.coins ? ` · +${money(x.coins)}` : ''}`),
      };
    }
    case 'achClaimAll': {
      const ach = achOfSave(s.ach);
      const ids = Object.keys(ach.won).filter(id => !ach.won[id].claimed && achOf(id));
      const lv = Object.keys(ach.levels).filter(id => !ach.levels[id].claimed && levelOf(id));
      const day = ach.daily && ach.daily.date === achClock.today() && !ach.daily.claimed ? streakReward(ach.daily.streak) : null;
      if (!ids.length && !lv.length && !day) return s;
      const points = ids.reduce((n, id) => n + achOf(id)!.points, 0) + lv.reduce((n, id) => n + levelOf(id)!.points, 0) + (day?.points ?? 0);
      const coins = ids.reduce((n, id) => n + (achOf(id)!.coins ?? 0), 0) + lv.reduce((n, id) => n + levelOf(id)!.coins, 0) + (day?.coins ?? 0);
      return {
        ...s,
        ach: {
          ...ach,
          won: { ...ach.won, ...Object.fromEntries(ids.map(id => [id, { ...ach.won[id], claimed: true }])) },
          levels: { ...ach.levels, ...Object.fromEntries(lv.map(id => [id, { ...ach.levels[id], claimed: true }])) },
          daily: day ? { ...ach.daily!, claimed: true } : ach.daily,
        },
        points: s.points + points,
        coins: s.coins + coins,
        toast: toast(`Rewards claimed: +${fmt(points)} points${coins ? ` · +${money(coins)}` : ''}`),
      };
    }
    case 'levelClaim': {
      const ach = achOfSave(s.ach);
      const w = ach.levels[a.id];
      const l = levelOf(a.id);
      if (!w || w.claimed || !l) return s;
      return {
        ...s,
        ach: { ...ach, levels: { ...ach.levels, [a.id]: { ...w, claimed: true } } },
        coins: s.coins + l.coins,
        points: s.points + l.points,
        ...gainXp(s, 0.1 * l.n),
        toast: toast(`Level ${l.n} · ${l.name}: +${money(l.coins)} · +${fmt(l.points)} points`),
      };
    }
    case 'waterBuy': {
      const tank = tankOf(s.tank);
      const cap = capacityOf(s);
      const room = Math.max(0, cap - tank.level);
      if (room < 1) return { ...s, toast: toast('The tank is full') };
      const gate = idBlock(s, WATER.buys, a.kind);
      if (gate) return { ...s, toast: toast(gate) };
      const o = waterBuyOf(a.kind);
      const litres = Math.min(room, o.litres);
      const price = waterBuyPrice(o, litres);
      if (s.coins < price) return { ...s, toast: toast(`You need ${money(price)} for that water`) };
      return {
        ...s,
        coins: s.coins - price,
        tank: { ...tank, level: tank.level + litres, bought: { ...tank.bought, [a.kind]: (tank.bought[a.kind] ?? 0) + litres } },
        toast: toast(`${fmt(litres)} L ${a.kind === 'piped' ? 'of piped water' : a.kind === 'transported' ? 'delivered by bowser' : `· ${o.name.toLowerCase()}`} · −${money(price)}`),
      };
    }
    case 'herdSet': {
      const tank = tankOf(s.tank);
      const cows = Math.max(0, Math.min(WATER.herd.maxCows, Math.round(a.cows)));
      const hens = Math.max(0, Math.min(WATER.herd.maxHens, Math.round(a.hens)));
      if (cows === tank.herd.cows && hens === tank.herd.hens) return s;
      // animals are bought at their price and sold for a share of it (src/livestock/config.ts)
      const cost = herdCost(tank.herd.cows, cows, LIFE.price.cow) + herdCost(tank.herd.hens, hens, LIFE.price.hen);
      if (cost > s.coins) return { ...s, toast: toast(`That costs ${money(cost)} and you have ${money(s.coins)}`) };
      return { ...s, coins: s.coins - cost, tank: { ...tank, herd: { cows, hens } } };
    }
    case 'herdBuy': {
      // the fish live in the pond, not the herd: bought as fingerlings, sold by netting them
      if (a.group === 'fish') return a.n > 0 ? play(s, { type: 'fishStock', n: a.n }) : play(s, { type: 'fishNet' });
      const herd = tankOf(s.tank).herd;
      const max = a.group === 'cows' ? WATER.herd.maxCows : WATER.herd.maxHens;
      const to = Math.max(0, Math.min(max, herd[a.group] + a.n));
      if (to === herd[a.group]) return { ...s, toast: toast(a.n > 0 ? `The farm keeps at most ${max} ${a.group}` : `You have no ${a.group} to sell`) };
      let next = play(s, { type: 'herdSet', cows: a.group === 'cows' ? to : herd.cows, hens: a.group === 'hens' ? to : herd.hens });
      if (tankOf(next.tank).herd[a.group] !== to) return next;
      // the first animals bought for an enclosure: it is stocked
      const tk = tankOf(next.tank);
      if (to > herd[a.group] && tk.toBuy?.includes(a.group)) next = { ...next, tank: { ...tk, toBuy: tk.toBuy.filter(g => g !== a.group) } };
      const n = Math.abs(to - herd[a.group]);
      const word = a.group === 'cows' ? (n === 1 ? 'cow' : 'cows') : n === 1 ? 'hen' : 'hens';
      return { ...next, toast: toast(`${to > herd[a.group] ? 'Bought' : 'Sold'} ${n} ${word} · ${money(Math.abs(s.coins - next.coins))}`) };
    }
    case 'animalCare': {
      const r = doCare(s, a.id);
      return 'error' in r ? { ...s, toast: toast(r.error) } : { ...r.state, ...gainXp(s, 0.02), toast: toast(r.text) };
    }
    case 'animalLarder': {
      const r = sellLarder(s);
      return 'error' in r ? { ...s, toast: toast(r.error) } : { ...r.state, ...gainXp(s, 0.02), toast: toast(r.text) };
    }
    case 'animalFix': {
      const r = fixIssue(s, a.issue, a.fix);
      if ('error' in r) return { ...s, toast: toast(r.error) };
      const fixed = { ...r.state, ...(r.right ? gainXp(s, 0.06) : {}), points: s.points + (r.right ? 20 : 0), toast: toast(r.right ? `${r.text} · +20 points` : r.text) };
      // on the 3D farm, the right fix is then given by hand at the pen or the coop
      return r.right && onFarm(s) && !(s.jobs ?? []).some(j => j.key === `treat:${a.issue}`) ? { ...addJob(fixed, treatJob(a.issue, a.fix)), toast: fixed.toast } : fixed;
    }
    case 'checkFix': {
      const r = checkFix(s, a.subject, a.id, lifeOf(s.life).day);
      return 'error' in r ? { ...s, toast: toast(r.error) } : { ...r.state, ...gainXp(s, 0.02), toast: toast(r.text) };
    }
    case 'checkPlan': {
      const r = checkPlan(s, a.subject, a.id, a.day, lifeOf(s.life).day);
      return 'error' in r ? { ...s, toast: toast(r.error) } : { ...r.state, toast: toast(r.text) };
    }
    case 'checkDone': {
      const r = checkDone(s, a.subject, a.checked, lifeOf(s.life).day, a.of);
      // the fish checked all over is step 5 of the pond's training
      const fishDone = a.subject === 'fish' && r.state.checks?.full?.fish === lifeOf(s.life).day;
      return { ...r.state, ...(fishDone ? { fish: fishExamined(r.state.fish) } : {}), toast: toast(r.text) };
    }
    case 'animalPrevent': {
      const r = doPrevent(s, a.id);
      return 'error' in r ? { ...s, toast: toast(r.error) } : { ...r.state, ...gainXp(s, 0.03), toast: toast(r.text) };
    }
    case 'coopBuild': {
      const r = buildCoop(s, a.id);
      return 'error' in r ? { ...s, toast: toast(r.error) } : { ...r.state, ...gainXp(s, 0.1), points: s.points + 50, toast: toast(`${r.text} · +50 points`) };
    }
    case 'shedBuild': {
      const r = buildShed(s, a.id);
      return 'error' in r ? { ...s, toast: toast(r.error) } : { ...r.state, ...gainXp(s, 0.1), points: s.points + 60, toast: toast(`${r.text} · +60 points`) };
    }
    case 'powerInstall': {
      const block = stepBlock(s, a.id, s.coins, a.option);
      if (block) return { ...s, toast: toast(block) };
      const st = stepOf(a.id);
      const opt = partOptionOf(a.id, a.option);
      const p = powerOf(s.power);
      const day = lifeOf(s.life).day;
      const score = Math.max(0, Math.min(1, a.score));
      const parts = { ...p.parts, [a.id]: { day, score, ...(opt ? { option: opt.id } : {}) } };
      const fuel = a.id === 'fuel' ? Math.round((opt?.fill ?? POWER.firstFill) * (0.85 + 0.15 * score)) : p.fuel;
      const on = a.id === 'switchOn';
      const loads = on ? (a.loads ?? loadsAvailable(s)) : p.loads;
      const pts = on ? POWER.switchOnPoints : POWER.points;
      return {
        ...s,
        coins: s.coins - (opt?.price ?? st.price),
        points: s.points + pts,
        power: { ...p, parts, fuel, loads, day: on ? day : p.day },
        ...gainXp(s, 0.08),
        toast: toast(on ? `The power is on: ${loads.length} things powered · +${pts} points` : `${st.name} in${opt ? ` (${opt.name})` : ''} · +${pts} points`),
      };
    }
    case 'powerLoad': {
      const p = powerOf(s.power);
      if (!p.parts.switchOn) return { ...s, toast: toast('Switch the system on first (day 7)') };
      if (!loadsAvailable(s).includes(a.id)) return s;
      const loads = a.on ? [...new Set([...p.loads, a.id])] : p.loads.filter(x => x !== a.id);
      return { ...s, power: { ...p, loads }, toast: toast(`${POWER.loads[a.id].name} ${a.on ? 'switched on' : 'switched off'}`) };
    }
    case 'powerFuel': {
      const p = powerOf(s.power);
      if (!p.parts.fuel) return { ...s, toast: toast('Put in the diesel tank first (day 6)') };
      const litres = Math.max(0, Math.min(a.litres, fuelTankL(s) - p.fuel));
      if (litres <= 0) return { ...s, toast: toast('The diesel tank is full') };
      const cost = Math.round(litres * POWER.dieselPrice);
      if (s.coins < cost) return { ...s, toast: toast(`You need ${money(cost)} for ${litres} L of diesel`) };
      return { ...s, coins: s.coins - cost, power: { ...p, fuel: p.fuel + litres }, toast: toast(`${litres} L of diesel in the tank · ${money(cost)}`) };
    }
    case 'tractorHub':
      return hubAction(s, a);
    case 'finDeposit': {
      const f = financeOf(s.finance);
      const amount = Math.round(a.amount * 100) / 100;
      const no = depositBlock('savings', amount, s.coins);
      if (no) return { ...s, toast: toast(no === 'Not enough in your wallet' ? `You have ${money(s.coins)} in your wallet` : no.startsWith('The least') ? `The least you can save is ${money(PRODUCTS.savings.min)}` : no) };
      return { ...s, coins: s.coins - amount, finance: { ...f, savings: f.savings + amount, log: [{ day: lifeOf(s.life).day, text: `Saved ${money(amount)}.` }, ...f.log].slice(0, 40) }, toast: toast(`${money(amount)} into your SACCO savings`) };
    }
    case 'finWithdraw': {
      const f = financeOf(s.finance);
      const amount = Math.min(f.savings, Math.round(a.amount * 100) / 100);
      if (!(amount > 0)) return { ...s, toast: toast('Nothing in your savings to take out') };
      return { ...s, coins: s.coins + amount, finance: { ...f, savings: Math.round((f.savings - amount) * 100) / 100, log: [{ day: lifeOf(s.life).day, text: `Took ${money(amount)} out of savings.` }, ...f.log].slice(0, 40) }, toast: toast(`${money(amount)} back in your wallet`) };
    }
    case 'finInvest': {
      const f = financeOf(s.finance);
      const p = PRODUCTS[a.product];
      const amount = Math.round(a.amount * 100) / 100;
      const no = depositBlock(a.product, amount, s.coins);
      if (no) return { ...s, toast: toast(no === 'Not enough in your wallet' ? `You have ${money(s.coins)} in your wallet` : no.startsWith('The least') ? `The least for the ${p.name} is ${money(p.min)}` : no) };
      const day = lifeOf(s.life).day;
      const id = Math.max(0, ...f.holdings.map(h => h.id)) + 1;
      const h = { id, product: a.product, principal: amount, value: amount, since: day, ...(p.lockDays ? { matures: day + p.lockDays } : {}) };
      return { ...s, coins: s.coins - amount, finance: { ...f, holdings: [...f.holdings, h], log: [{ day, text: `Invested ${money(amount)}: ${p.name}.` }, ...f.log].slice(0, 40) }, ...gainXp(s, 0.01), toast: toast(`${money(amount)} invested: ${p.name}${p.lockDays ? `: paid back on farm day ${day + p.lockDays}` : ''}`) };
    }
    case 'finSell': {
      const f = financeOf(s.finance);
      const h = f.holdings.find(x => x.id === a.id);
      if (!h) return s;
      const day = lifeOf(s.life).day;
      const out = payoutOf(h, day);
      // what the holding earned is given up when a T-bill comes out early, and the fee is a cost
      const lost = Math.round((h.value - out.pay) * 100) / 100;
      const earnedBy = { ...f.earnedBy, [h.product]: Math.round(((f.earnedBy[h.product] ?? 0) - lost) * 100) / 100 };
      const p = PRODUCTS[h.product];
      return {
        ...s,
        coins: s.coins + out.pay,
        finance: { ...f, holdings: f.holdings.filter(x => x.id !== h.id), earned: Math.round((f.earned - lost) * 100) / 100, earnedBy, log: [{ day, text: `Took ${money(out.pay)} out: ${p.name}${out.early ? ' early: the interest was lost' : ''}.` }, ...f.log].slice(0, 40) },
        toast: toast(`${money(out.pay)} back in your wallet${out.early ? ' (out early: no interest)' : out.fee ? ` after a ${money(out.fee)} fee` : ''}`),
      };
    }
    case 'finGoal':
      return { ...s, finance: { ...financeOf(s.finance), goal: a.goal && a.goal.target > 0 ? { name: a.goal.name.trim().slice(0, 40) || 'My goal', target: Math.round(a.goal.target) } : null } };
    case 'kakumaGive': {
      const g = giftOf(a.gift);
      if (!g) return s;
      if (kakumaPhase() === 'over') return { ...s, toast: toast('The Kakuma event has ended: thank you for every gift') };
      if (s.coins < g.price) return { ...s, toast: toast(`You need ${money(g.price)} for ${g.name.toLowerCase()}`) };
      const pts = GIFT_POINTS * (kakumaPhase() === 'on' ? 2 : 1);
      const kakuma = addGift(kakumaOf(s.kakuma), { t: Date.now(), date: today(), kind: g.kind, label: g.name, money: g.price, kg: 0, meals: g.meals });
      return { ...s, coins: s.coins - g.price, points: s.points + pts, kakuma, ...gainXp(s, 0.02), toast: toast(`Thank you! ${g.name} is on its way to Kakuma with WFP · about ${g.meals} meals · +${pts} points`) };
    }
    case 'kakumaGiveStore': {
      if (kakumaPhase() === 'over') return { ...s, toast: toast('The Kakuma event has ended: thank you for every gift') };
      const p = s.produce ?? {};
      const have = p.store?.[a.produce] ?? 0;
      const kg = Math.round(Math.min(STORE_GIFT_KG, have) * 10) / 10;
      if (kg <= 0) return { ...s, toast: toast(`No ${produceName(a.produce).toLowerCase()} in your store to give`) };
      const meals = Math.round(kg / KG_PER_MEAL);
      const pts = GIFT_POINTS * (kakumaPhase() === 'on' ? 2 : 1);
      const kakuma = addGift(kakumaOf(s.kakuma), { t: Date.now(), date: today(), kind: 'store', label: `${kg} kg ${produceName(a.produce).toLowerCase()}`, money: 0, kg, meals });
      const produce = { ...p, store: { ...(p.store ?? {}), [a.produce]: Math.round((have - kg) * 10) / 10 } };
      return { ...s, produce, points: s.points + pts, kakuma, ...gainXp(s, 0.02), toast: toast(`Thank you! ${kg} kg of ${produceName(a.produce).toLowerCase()} for families in Kakuma · about ${meals} meals · +${pts} points`) };
    }
    case 'kakumaTuck':
      return { ...s, kakuma: { ...kakumaOf(s.kakuma), tucked: a.tucked } };
    case 'produceSell': {
      const day = lifeOf(s.life).day;
      const r = sellProduce(s.produce, a.items, day, achClock.today(), coldRoom(s));
      if ('error' in r) return { ...s, toast: toast(r.error) };
      return { ...s, coins: s.coins + r.earned, produce: r.p, ...gainXp(s, 0.03), toast: toast(`Sold ${r.kg} kg at the stall · +${money(r.earned)} · profit ${money(r.earned - r.cost)}`) };
    }
    case 'produceSellGrades': {
      const day = lifeOf(s.life).day;
      const r = sellGrades(s.produce, a.picks, day, achClock.today(), coldRoom(s));
      if ('error' in r) return { ...s, toast: toast(r.error) };
      return { ...s, coins: s.coins + r.earned, produce: r.p, ...gainXp(s, 0.03), toast: toast(`Sold ${r.kg} kg at the stall · +${money(r.earned)} · profit ${money(r.earned - r.cost)}`) };
    }
    case 'storageSet': {
      const p = produceOf(s.produce);
      const m = STORAGE[a.method];
      if (!m || !isGraded(a.food) || !methodsFor(a.food).includes(a.method)) return { ...s, toast: toast(`${produceName(a.food)} can’t be kept that way`) };
      const owned = p.owned ?? [];
      const buy = m.buy && !owned.includes(a.method) ? m.buy : 0;
      if (buy > s.coins) return { ...s, toast: toast(`${m.name} cost ${money(buy)}: not enough money`) };
      const nextOwned = buy ? [...owned, a.method] : owned;
      const ctx = { ...storeCtx(s), owned: nextOwned };
      if (!canUse(a.method, ctx)) return { ...s, toast: toast(m.needs === 'coldRoom' ? 'The cold room needs the power system’s cooler switched on' : 'Crates in the shade come with the storehouse') };
      const produce = { ...p, owned: nextOwned, storage: { ...(p.storage ?? {}), [a.food]: a.method } };
      return { ...s, coins: s.coins - buy, produce, toast: toast(`${produceName(a.food)}: ${m.name.toLowerCase()}${buy ? ` · bought for ${money(buy)}` : ''}`) };
    }
    case 'produceRemind': {
      const p = produceOf(s.produce);
      return { ...s, produce: { ...p, remind: a.on }, toast: toast(a.on ? 'A reminder each morning to sell before prices drop' : 'Daily sell reminder off') };
    }
    case 'produceAuto': {
      const p = produceOf(s.produce);
      return { ...s, produce: { ...p, auto: a.on }, toast: toast(a.on ? 'The stall sells what is left of the day’s 25 kg each evening' : 'Daily selling off: you choose what the stall sells') };
    }
    case 'restaurantCook': {
      const day = lifeOf(s.life).day;
      const r = cookMeal(s.produce, a.dish, a.plates, day, achClock.today(), coldRoom(s));
      if ('error' in r) return { ...s, toast: toast(r.error) };
      const d = dishOf(a.dish);
      const fed = Math.round(peopleDays(nutritionOf(d.plate)).protein * r.plates * 10) / 10;
      return {
        ...s,
        coins: s.coins + r.earned,
        produce: r.p,
        points: s.points + RESTAURANT.points,
        ...gainXp(s, 0.04),
        toast: toast(`${r.plates} plates of ${d.name.toLowerCase()} sold · +${money(r.earned)} · profit ${money(r.profit)} (${money(r.extra)} more than selling the food raw) · a day’s protein for ${fed} people`),
      };
    }
    case 'shopSell': {
      const day = lifeOf(s.life).day;
      const r = sellTo(s.produce, a.given, a.asked, day, achClock.today(), coldRoom(s));
      if ('error' in r) return { ...s, toast: toast(r.error) };
      const tip = Math.max(0, Math.round(a.tip * 100) / 100);
      return { ...s, coins: s.coins + r.earned + tip, produce: r.p, ...gainXp(s, 0.01) };
    }
    case 'shopMeal': {
      const day = lifeOf(s.life).day;
      let produce = s.produce;
      let earned = 0;
      for (const d of a.dishes) {
        const r = cookMeal(produce, d, 1, day, achClock.today(), coldRoom(s));
        if ('error' in r) return { ...s, toast: toast(r.error) };
        produce = r.p;
        earned += r.earned;
      }
      const extra = Math.round((Math.max(0, a.tip) - Math.min(Math.max(0, a.discount), earned)) * 100) / 100;
      return { ...s, coins: s.coins + earned + extra, produce, points: s.points + Math.ceil(RESTAURANT.points / 2), ...gainXp(s, 0.015) };
    }
    case 'ghPlant': {
      const g = greenhouseOf(s.greenhouse);
      const day = lifeOf(s.life).day;
      const b = g.beds[a.bed];
      if (!b) return s;
      if (day < GREENHOUSE.openDay) return { ...s, toast: toast(`The greenhouse opens on day ${GREENHOUSE.openDay}`) };
      if (b.crop) return { ...s, toast: toast(`${BED_NAMES[a.bed]} already grows ${ghCropOf(b.crop).name.toLowerCase()}`) };
      const c = ghCropOf(a.crop);
      if (s.coins < c.cost) return { ...s, toast: toast(`You need ${money(c.cost)} to plant ${c.name.toLowerCase()}`) };
      return {
        ...s,
        coins: s.coins - c.cost,
        points: s.points + GREENHOUSE.plantPoints,
        greenhouse: plantBed(g, a.bed, a.crop, a.score, day),
        ...gainXp(s, 0.06),
        toast: toast(`Greenhouse ${BED_NAMES[a.bed].toLowerCase()} planted with ${c.name.toLowerCase()} · first pick on day ${day + c.grow} · +${GREENHOUSE.plantPoints} points`),
      };
    }
    case 'ghWater': {
      const g = greenhouseOf(s.greenhouse);
      const day = lifeOf(s.life).day;
      const want = g.beds.map((_, i) => i).filter(i => (a.bed < 0 || i === a.bed) && g.beds[i].crop && g.beds[i].watered < day);
      if (!want.length) return { ...s, toast: toast(a.bed < 0 ? 'Every bed is watered for today' : `${BED_NAMES[a.bed]} is watered for today`) };
      const need = want.reduce((n, i) => n + ghCropOf(g.beds[i].crop!).water, 0);
      const t = tankOf(s.tank);
      if (t.level < need) return { ...s, toast: toast(`The tank has ${Math.round(t.level)} L: the greenhouse needs ${need} L. Buy water (Climate › Water)`) };
      const beds = g.beds.map((x, i) => (want.includes(i) ? { ...x, watered: day, health: Math.min(100, x.health + 5) } : x));
      return { ...s, greenhouse: { ...g, beds }, tank: { ...t, level: t.level - need }, toast: toast(`${want.length === 1 ? BED_NAMES[want[0]] : `${want.length} beds`} watered: ${need} L from the tank`) };
    }
    case 'ghHarvest': {
      const day = lifeOf(s.life).day;
      const b = greenhouseOf(s.greenhouse).beds[a.bed];
      if (!b?.crop) return s;
      if (day < b.ready) return { ...s, toast: toast(`Not ready yet: ${BED_NAMES[a.bed].toLowerCase()} is ready on day ${b.ready}`) };
      const r = pickBed(s.greenhouse, a.bed, a.score, day)!;
      const c = ghCropOf(r.crop);
      return {
        ...s,
        greenhouse: r.g,
        produce: stock(s.produce, { [c.produce]: r.kg }),
        points: s.points + GREENHOUSE.harvestPoints,
        ...gainXp(s, 0.05),
        toast: toast(`${r.kg} kg of ${c.name.toLowerCase()} into the storehouse · ${harvestLine({ [c.produce]: r.kg })} · +${GREENHOUSE.harvestPoints} points${r.spent ? ` · the plants are spent: plant ${BED_NAMES[a.bed].toLowerCase()} again` : ''}`),
      };
    }
    case 'forestSell': {
      const day = lifeOf(s.life).day;
      const p = plantOf(a.id);
      const c = s.climate;
      const q = quoteSale(s.forest, a.id, a.kind, day, FACTORS.credit.value, payRate(c.level));
      if (!q.ok) return { ...s, toast: toast(`${p.name}: ${q.why}`) };
      const forest = sell(s.forest, q, day);
      if (a.kind === 'crop')
        return {
          ...s,
          forest,
          coins: s.coins + q.coins,
          points: s.points + FOREST.cropPoints,
          ...gainXp(s, 0.02),
          toast: toast(`${p.name}: ${p.crop.what} sold for ${money(q.coins)} · the plant lives on, no credits lost · +${FOREST.cropPoints} points`),
        };
      // felled: the wood's carbon goes back into the air and the credits for it are cancelled (a reversal)
      const { c: logged } = record(c, `Mini forest · ${p.name} felled for ${p.fell!.what}`, 'land', { emit: { trees: q.co2 } });
      const cancelled = Math.min(logged.credits, q.credits);
      return {
        ...s,
        forest,
        coins: s.coins + q.coins,
        climate: { ...logged, credits: logged.credits - cancelled, seasonCredits: Math.max(0, logged.seasonCredits - cancelled) },
        ledger: reverse(s.ledger, 'co2', cancelled, `Mini forest: ${p.name} felled`, payClock.today()),
        ...gainXp(s, 0.02),
        toast: toast(`${p.name} felled: +${money(q.coins)} · ${Math.round(q.co2)} kg CO₂ back in the air · ${cancelled.toFixed(1)} credits cancelled`),
      };
    }
    case 'forestKeep': {
      const day = lifeOf(s.life).day;
      const p = plantOf(a.id);
      if (keptToday(s.forest, a.id, day)) return { ...s, toast: toast(`${p.name} stays standing`) };
      return { ...s, forest: keepStanding(s.forest, a.id, day), points: s.points + FOREST.keepPoints, toast: toast(`${p.name} stays standing: it keeps storing carbon · +${FOREST.keepPoints} points`) };
    }
    case 'forestPlant': {
      const day = lifeOf(s.life).day;
      const t = saplingOf(a.id);
      const r = canPlant(s.forest, a.id, day);
      if (!r.ok) return { ...s, toast: toast(`${t.name}: ${r.why}`) };
      // the tree goes in the next hole: water credits at once, points, and more CO₂ credits each day as it grows
      const coins = Math.round(t.water * CREDIT_TYPES.water.rate);
      const today = payClock.today();
      const n = plantedCount(s.forest) + 1;
      const planted = addEntry(
        { ...s, forest: plantTree(s.forest, a.id, day), coins: s.coins + coins, points: s.points + PLANTING.points, ledger: earn(s.ledger, 'water', t.water, coins, `Mini forest: ${t.name} planted`, today), ...gainXp(s, 0.03) },
        'water',
        `Water credits · ${t.name} planted in the mini forest`,
        coins,
        s.coins + coins,
        { credits: t.water },
      );
      return {
        ...planted,
        toast: toast(`${t.name} planted (${n} of ${PLANTING.holes}) · +${t.water} water credits (${money(coins)}) · +${PLANTING.points} points · up to ${(grownRate(a.id) / FACTORS.credit.value).toFixed(2)} more CO₂ credits a day as it grows`),
      };
    }
    case 'fishTask':
    case 'fishCare': {
      const day = lifeOf(s.life).day;
      const r = a.type === 'fishTask' ? fishTask(s.fish, a.id, day, s.coins) : fishCare(s.fish, a.id, day, s.coins, fishGrowth(s));
      if ('error' in r) return { ...s, toast: toast(r.error) };
      return { ...s, fish: r.f, coins: s.coins - r.cost, points: s.points + r.points, ...gainXp(s, 0.02), toast: toast(`${r.text} · +${r.points} points`) };
    }
    case 'fishStock': {
      const day = lifeOf(s.life).day;
      const was = fishOf(s.fish);
      const r = stockFish(s.fish, a.n, day, s.coins);
      if ('error' in r) return { ...s, toast: toast(r.error) };
      const l = lifeOf(s.life);
      // a new school in an empty pond starts healthy, with the last school's problems gone
      const empty = was.stocked === null || was.fish <= 0;
      const life: LifeState = empty ? { ...l, health: { ...l.health, fish: LIFE.health.start }, issues: l.issues.filter(i => issueOf(i.id).group !== 'fish') } : l;
      // the pond's first fish: it is stocked (src/livestock/buy.ts)
      const tk = s.tank?.toBuy?.includes('fish') ? { ...s.tank, toBuy: s.tank.toBuy.filter(g => g !== 'fish') } : s.tank;
      return { ...s, tank: tk, fish: r.f, life: { ...life, totals: { ...life.totals, spent: life.totals.spent + r.cost } }, coins: s.coins - r.cost, toast: toast(`${r.text} · −${money(r.cost)}`) };
    }
    case 'fishNet': {
      const l = lifeOf(s.life);
      const r = netForSale(s.fish, l.day, LIFE.fishCatch.most, LIFE.fishCatch.fromG);
      if ('error' in r) return { ...s, toast: toast(r.error) };
      const life: LifeState = {
        ...l,
        today: { ...l.today, fish: Math.round((l.today.fish + r.kg) * 10) / 10, earned: l.today.earned + r.coins },
        totals: { ...l.totals, fish: Math.round((l.totals.fish + r.kg) * 10) / 10, earned: l.totals.earned + r.coins },
      };
      return { ...s, fish: r.f, life, coins: s.coins + r.coins, ...gainXp(s, 0.02), toast: toast(`${r.text} · +${money(r.coins)}`) };
    }
    case 'fishHarvest': {
      const day = lifeOf(s.life).day;
      const r = fishHarvest(s.fish, day);
      if ('error' in r) return { ...s, toast: toast(r.error) };
      const sold = addEntry({ ...s, fish: r.f, coins: s.coins + r.coins, points: s.points + FISH.points.harvest, ...gainXp(s, 0.06) }, 'animals', `Fish pond: ${r.fish} tilapia, ${r.kg} kg`, r.coins, s.coins + r.coins);
      return { ...sold, toast: toast(`${r.text} for ${money(r.coins)} · +${FISH.points.harvest} points · drain and lime the pond for the next cycle`) };
    }
    case 'storeMake': {
      const day = lifeOf(s.life).day;
      if (day < GREENHOUSE.openDay) return { ...s, toast: toast(`The storehouse opens on day ${GREENHOUSE.openDay}`) };
      const r = makeProduct(s.produce, s.storehouse, a.recipe, a.batches, a.score, day, s.coins, coldRoom(s));
      if ('error' in r) return { ...s, toast: toast(r.error) };
      const name = recipeOf(a.recipe).out;
      return {
        ...s,
        coins: s.coins - r.making,
        produce: r.p,
        storehouse: r.h,
        points: s.points + STOREHOUSE.points * r.batches,
        ...gainXp(s, 0.04),
        toast: toast(`${r.kg} kg of ${PRODUCE[name].name.toLowerCase()} made and stored · worth ${money(r.extra)} more than selling the food raw, after ${money(r.making)} for the making`),
      };
    }
    case 'shedChoose': {
      const gate = idBlock(s, OPTIONS[a.kind], a.id);
      if (gate) return { ...s, toast: toast(gate) };
      const t = s.trial;
      let next: GameState = { ...s, prefs: { ...(s.prefs ?? {}), [a.kind]: a.id } };
      const set: number[] = [];
      if (t && t.phase !== 'done')
        t.plans.forEach((_, farm) => {
          if (plotsOf(next.trial!, farm)[0][a.kind] === a.id) return set.push(farm);
          const after = play({ ...next, toast: null }, { type: 'plotSet', farm, kind: a.kind, plot: 0, value: a.id });
          if (after.trial !== next.trial) {
            next = { ...after, toast: null };
            set.push(farm);
          }
        });
      const item = a.kind === 'seed' ? 'seeds' : a.kind === 'fert' ? 'fertilizer' : 'sprayer';
      const name = OPTIONS[a.kind].find(o => o.id === a.id)?.name ?? a.id;
      return { ...next, field: { ...next.field, carry: item }, toast: toast(`${name}${set.length ? ` for ${set.map(farmName).join(', ')}` : ': kept for your next planting'} · picked up`) };
    }
    case 'securityBuy': {
      const m = measureOf(a.id);
      const gate = idBlock(s, MEASURES, a.id);
      if (gate && !securityOf(s.security).owned.includes(a.id)) return { ...s, toast: toast(gate) };
      const sec = securityOf(s.security);
      if (m.kind === 'nightly') return play(s, { type: 'securityHire', id: a.id, on: true });
      if (sec.owned.includes(a.id)) return { ...s, toast: toast(`You have the ${m.name.toLowerCase()} already`) };
      if (s.coins < m.price) return { ...s, toast: toast(`You need ${money(m.price)} for the ${m.name.toLowerCase()}`) };
      return {
        ...s,
        coins: s.coins - m.price,
        security: {
          ...sec,
          owned: [...sec.owned, a.id],
          upkeep: m.weekly ? { ...sec.upkeep, [a.id]: sec.totals.nights + UPKEEP.every } : sec.upkeep,
          totals: { ...sec.totals, spent: sec.totals.spent + m.price },
        },
        ...gainXp(s, 0.04),
        toast: toast(`${m.name}${m.price ? ` · −${money(m.price)}` : ''}${m.nightly ? ` · ${money(m.nightly)} a night` : ''}${m.weekly ? ` · ${money(m.weekly)} a week upkeep` : ''}`),
      };
    }
    case 'securityUpkeep': {
      const m = measureOf(a.id);
      const sec = securityOf(s.security);
      if (!m.weekly || !sec.owned.includes(a.id) || !sec.worn.includes(a.id)) return s;
      if (s.coins < m.weekly) return { ...s, toast: toast(`You need ${money(m.weekly)} for the upkeep`) };
      return {
        ...s,
        coins: s.coins - m.weekly,
        security: {
          ...sec,
          worn: sec.worn.filter(x => x !== a.id),
          upkeep: { ...sec.upkeep, [a.id]: sec.totals.nights + UPKEEP.every },
          totals: { ...sec.totals, paid: sec.totals.paid + m.weekly },
        },
        toast: toast(`${m.name}: upkeep paid · −${money(m.weekly)}`),
      };
    }
    case 'securityHire': {
      const m = measureOf(a.id);
      const sec = securityOf(s.security);
      if (m.kind !== 'nightly' || sec.hired.includes(a.id) === a.on) return s;
      const gate = a.on ? idBlock(s, MEASURES, a.id) : null;
      if (gate) return { ...s, toast: toast(gate) };
      return {
        ...s,
        security: { ...sec, hired: a.on ? [...sec.hired, a.id] : sec.hired.filter(x => x !== a.id) },
        toast: toast(a.on ? `${m.name} hired: ${money(m.nightly ?? 0)} a night, paid each morning` : `${m.name}: no longer hired`),
      };
    }
    case 'securityLock': {
      const job = lockRound(s).find(r => r.id === a.id);
      if (!job) return { ...s, toast: toast(`${lockOf(a.id).label}: nothing to guard tonight`) };
      if (job.done) return s;
      const sec = securityOf(s.security);
      const day = lifeOf(s.life).day;
      const left = lockRound(s).filter(r => !r.done && r.id !== a.id).length;
      return {
        ...s,
        security: { ...sec, lockup: { day, done: [...lockedTonight(s), a.id] } },
        ...gainXp(s, 0.01),
        toast: toast(left ? `${job.label}: done · ${left} more before dark` : 'All locked up for the night'),
      };
    }
    case 'drawPolicy': {
      const tank = tankOf(s.tank);
      return tank.policy === a.policy ? s : { ...s, tank: { ...tank, policy: a.policy } };
    }
    case 'coverBuy': {
      const t = s.trial;
      const tank = tankOf(s.tank);
      if (!t || t.phase === 'done') return { ...s, toast: toast('Crop cover is bought for a cycle: plan one first') };
      if (tank.cover?.cycle === t.cycle) return { ...s, toast: toast('This cycle is already covered') };
      const plan = coverPlanOf(a.plan);
      const gate = idBlock(s, WATER.cover.plans, plan.id);
      if (gate) return { ...s, toast: toast(gate) };
      const q = coverQuote(s, plan.id);
      if (s.coins < q.premium) return { ...s, toast: toast(`You need ${money(q.premium)} for crop cover`) };
      return { ...s, coins: s.coins - q.premium, tank: { ...tank, cover: { cycle: t.cycle, premium: q.premium, plan: plan.id } }, toast: toast(`${plan.name} for cycle ${t.cycle} · −${money(q.premium)}`) };
    }
    case 'treatChoose': {
      const t = s.trial;
      if (!t || t.phase !== 'growing') return s;
      const ck = checkKey(a.farm, a.day);
      const rec = t.checks[ck];
      if (!rec?.right || rec.treated || rec.treatment === a.id) return s;
      // a way already bought stays the way
      if (rec.paid !== undefined) return s;
      return { ...s, trial: { ...t, checks: { ...t.checks, [ck]: { ...rec, treatment: a.id } } } };
    }
    case 'treatBuy': {
      const t = s.trial;
      if (!t || t.phase !== 'growing') return s;
      const ck = checkKey(a.farm, a.day);
      const rec = t.checks[ck];
      if (!rec?.right || !rec.fix || rec.treated || rec.paid !== undefined) return s;
      const h = hazardFor(t, a.farm, a.day);
      const cost = treatCostFor(t, a.farm, a.day, h);
      const way = treatmentOf(h, rec.treatment);
      if (s.coins < cost) return { ...s, toast: toast(`${way?.label ?? 'This fix'} costs ${money(cost)} and you have ${money(s.coins)}`) };
      return {
        ...s,
        coins: s.coins - cost,
        trial: { ...t, checks: { ...t.checks, [ck]: { ...rec, paid: cost } }, treatments: t.treatments.map((n, i) => (i === a.farm ? n + cost : n)) },
        toast: toast(`Bought: ${(way?.label ?? 'the fix').toLowerCase()} for ${farmName(a.farm)} · −${money(cost)} · now do the work`),
      };
    }
    case 'strategySet': {
      const t = s.trial;
      if (!t || t.phase === 'done' || a.farm >= t.plans.length) return s;
      const f = s.field.cycle === t.cycle ? s.field : emptyField(t.cycle);
      // a row already sown keeps its strategy
      if (t.phase === 'growing' && doneMask(f, t.cycle, a.farm, 'sow')) return { ...s, toast: toast(`${farmName(a.farm)} is already sown: its rows keep their strategies`) };
      const dimOpts = DIMENSIONS.find(d => d.id === a.dim)?.options ?? [];
      const gate = idBlock(s, dimOpts, a.option);
      if (gate) return { ...s, toast: toast(gate) };
      const rows = Array.from({ length: ROWS_PER_FARM }, (_, r) => ({ ...(t.strategies?.[a.farm]?.[r] ?? {}) }));
      rows.forEach((st, r) => {
        if (a.row === -1 || a.row === r) st[a.dim] = a.option;
      });
      const strategies = t.plans.map((_, i) => (i === a.farm ? rows : (t.strategies?.[i] ?? Array.from({ length: ROWS_PER_FARM }, () => ({})))));
      const next: Trial = { ...t, strategies };
      // once the farms are paid for, a change is paid (or refunded) at once
      const delta = t.phase === 'growing' ? farmCost(next, a.farm) - farmCost(t, a.farm) : 0;
      if (delta > s.coins) return { ...s, toast: toast(`That costs ${money(delta)} more and you have ${money(s.coins)}`) };
      return { ...s, coins: s.coins - delta, trial: next };
    }
    case 'evidenceAnswer':
    case 'evidenceTag':
      return { ...s, evidence: evidenceReduce(s.evidence, a) };
    case 'riskSnap':
    case 'riskFixed':
    case 'riskTap':
      return { ...s, risk: riskReduce(s.risk, a) };
    case 'partnerApply':
      return { ...s, partnerApps: [...(s.partnerApps ?? []), a.app] };
    case 'partnerPick': {
      const picks = s.partnerPicks ?? [];
      return { ...s, partnerPicks: picks.includes(a.id) ? picks.filter(x => x !== a.id) : [...picks, a.id] };
    }
    case 'partnerSave': {
      const b = brandOf(a.id);
      const saved = s.offers ?? [];
      if (!b || saved.includes(a.id)) return s;
      const code = offerCode(b.id, s.farmer?.name);
      return { ...s, offers: [...saved, a.id], note: `Offer from ${b.name}: ${b.offer.title}, code ${code}. ${b.offer.line}.`, toast: toast(`Offer from ${b.name}: code ${code} · it is in Messages`) };
    }
    case 'jobAdd': {
      const jobs = s.jobs ?? [];
      if (jobs.some(j => j.key === a.job.key)) return { ...s, modal: null, fromMenu: false, toast: toast(`Already on your jobs: ${a.job.title.toLowerCase()}`) };
      if (jobs.length >= JOBS_MAX) return { ...s, toast: toast('Your hands are full: finish a job on the farm first') };
      // the action must be possible now (money, the day, the order of parts): a refusal says why, and nothing is added
      if (a.job.then) {
        const n = play(s, a.job.then);
        if (!changedState(s, n)) return n.toast && n.toast !== s.toast ? { ...s, toast: n.toast } : s;
      }
      return addJob(s, a.job);
    }
    case 'jobStep': {
      const jobs = s.jobs ?? [];
      if (!jobs.some(j => j.id === a.id)) return s;
      return { ...s, jobs: jobs.map(j => (j.id === a.id ? { ...j, done: Math.min(j.stops.length, j.done + 1) } : j)) };
    }
    case 'jobDone':
      return jobDone(s, a.id);
    case 'jobDrop': {
      const job = (s.jobs ?? []).find(j => j.id === a.id);
      if (!job) return s;
      return { ...s, jobs: (s.jobs ?? []).filter(j => j.id !== a.id), toast: toast(`Dropped: ${job.title.toLowerCase()}${job.then ? '. Nothing was paid' : ''}`) };
    }
    case 'tidyDay': {
      const today = achClock.today();
      if (s.tidy?.date === today) return s;
      const first = !s.tidy?.date;
      return {
        ...s,
        tidy: tidyFor(s.tidy, today),
        toast: toast(first ? 'Tidy-up: clear 3 bushes and 5 rocks around the farm every day' : 'New day: 3 bushes and 5 rocks to clear around the farm'),
      };
    }
    case 'tidyClear': {
      const r = clearPiece(s.tidy, a.id, achClock.today());
      if (!r) return s;
      return {
        ...s,
        tidy: r.tidy,
        points: s.points + r.points,
        coins: s.coins + r.coins,
        ...(r.finished
          ? { toast: toast(`Farm tidy! +${money(r.coins)} · +${r.points} points${r.tidy.streak > 1 ? ` · ${r.tidy.streak}-day tidy streak` : ''}`) }
          : {}),
      };
    }
    case 'csaDone': {
      const r = finishRun(s.csa, a.id, a.score, achClock.today(), !!a.daily);
      const name = practiceOf(a.id).name;
      const bits = [r.coins ? `+${money(r.coins)}` : '', r.points ? `+${r.points} points` : '', r.credits ? `+${r.credits} climate credits` : '', r.levelUp ? `skill: ${r.levelUp}` : ''].filter(Boolean);
      return {
        ...s,
        csa: r.csa,
        coins: s.coins + r.coins,
        points: s.points + r.points,
        toast: toast(`${r.drill ? 'Today’s drill done' : name}: ${'★'.repeat(r.stars) || 'no stars yet'}${bits.length ? ` · ${bits.join(' · ')}` : ''}`),
      };
    }
    case 'give': {
      const today = achClock.today();
      const double = focusRegion(today).id === a.region || daysOn(today).length > 0;
      const r = give(s.giving, a.region, a.pack, s.coins, double, today);
      if ('error' in r) return { ...s, toast: toast(r.error.replace(/\d+/, n => money(+n))) };
      const coins = s.coins - r.amount;
      const paid = addEntry({ ...s, coins, giving: r.giving, points: s.points + r.points }, 'giving', `Gift: ${r.pack.name} · ${r.region.name}`, -r.amount, coins);
      return {
        ...paid,
        toast: toast(r.met ? `${r.region.name}: appeal met! +${r.points} points (${MET_BONUS} bonus points)` : `Thank you: ${lowerFirst(r.pack.name)} for ${r.region.name} · +${r.points} points${double ? ' (double)' : ''}`),
      };
    }
    case 'orgVisit': {
      const g = givingOf(s.giving);
      if (!orgOf(a.id) || g.visits.includes(a.id)) return s;
      return { ...s, giving: { ...g, visits: [...g.visits, a.id] } };
    }
    case 'achDaily': {
      const ach = achOfSave(s.ach);
      const d = ach.daily;
      if (!d || d.claimed || d.date !== achClock.today()) return s;
      const r = streakReward(d.streak);
      return {
        ...s,
        ach: { ...ach, daily: { ...d, claimed: true } },
        coins: s.coins + r.coins,
        points: s.points + r.points,
        toast: toast(`Day ${d.streak} reward: +${money(r.coins)} · +${r.points} points`),
      };
    }
  }
}

/** The tractor screen's sections (src/tractor/hub.ts): each mini-game done changes the tractor or the driver. */
function hubAction(s: GameState, a: Extract<Action, { type: 'tractorHub' }>): GameState {
  const h = hubOf(s.hub);
  const day = lifeOf(s.life).day;
  const score = Math.max(0, Math.min(1, a.score));
  const done = { ...h.done, [a.section]: (h.done[a.section] ?? 0) + 1 };
  const best = { ...h.best, [a.section]: Math.max(h.best[a.section] ?? 0, Math.max(0, Math.min(1, a.score))) };
  const log = (text: string) => [{ day, text }, ...h.log].slice(0, 20);
  const pts = Math.round((HUB.points[a.section as keyof typeof HUB.points] ?? 0) * score);
  switch (a.section) {
    case 'train': {
      const d = a.drill ? drillOf(a.drill) : undefined;
      // a drill pays in full the first time it is passed, and for a better score; a repeat pays a third, no points
      const prev = d ? (h.drills[d.id] ?? 0) : 0;
      const better = !d || score > prev;
      const xp = h.xp + Math.round((better ? 30 : 10) * score);
      const got = better ? pts : 0;
      const drills = d ? { ...h.drills, [d.id]: Math.max(prev, score) } : h.drills;
      // the station's stars: how much of the school is passed
      const trainBest = d ? DRILLS.reduce((n, x) => n + (drills[x.id] ?? 0), 0) / DRILLS.length : best.train;
      const up = hubLevel(xp) > hubLevel(h.xp);
      const what = d ? `${d.verb}: passed` : 'Practice drive done';
      return { ...s, points: s.points + got, hub: { ...h, xp, done, best: { ...best, train: Math.max(h.best.train ?? 0, trainBest ?? 0) }, drills, log: log(d ? `Train, ${d.verb.toLowerCase()}: ${Math.round(score * 100)}%` : `Practice drive: ${Math.round(score * 100)}%`) }, ...gainXp(s, 0.04), toast: toast(up ? `Driver level ${hubLevel(xp)}: the tractor drives ${Math.round(hubLevel(xp) * HUB.speedPerLevel * 100)}% faster${got ? ` · +${got} points` : ''}` : `${what} · +${xp - h.xp} experience${got ? ` · +${got} points` : ''}`) };
    }
    case 'learn': {
      const l = a.id ? lessonOf(a.id) : undefined;
      if (!l) return s;
      const pass = score >= 0.6;
      const first = pass && !h.lessons.includes(l.id);
      return { ...s, points: s.points + (first ? pts : 0), hub: { ...h, xp: h.xp + (first ? 20 : 0), lessons: pass ? [...new Set([...h.lessons, l.id])] : h.lessons, done, best, log: log(`${l.title}: ${Math.round(score * 100)}%`) }, toast: toast(pass ? `${l.title}: passed${first ? ` · +${pts} points` : ''}` : `${l.title}: ${Math.round(score * 100)}%. Try again to pass`) };
    }
    case 'safety':
      return { ...s, points: s.points + (h.safetyDay === day ? 0 : pts), hub: { ...h, safetyDay: day, done, best, log: log('Safety check before starting') }, toast: toast(`Safety check done${h.safetyDay === day ? '' : ` · +${pts} points`}`) };
    case 'service': {
      const cost = Math.round(HUB.serviceCost * (1 - repairCut(s)));
      if (s.coins < cost) return { ...s, toast: toast(`Oil, grease and filters cost ${money(cost)}`) };
      const condition = Math.min(100, Math.round(h.condition + 10 + 25 * score));
      return { ...s, coins: s.coins - cost, points: s.points + pts, hub: { ...h, condition, done, best, log: log(`Serviced: condition ${condition}%`) }, toast: toast(`Serviced · condition ${condition}% · ${money(cost)}`) };
    }
    case 'repair': {
      const cost = Math.round(HUB.repairCost * (1 - repairCut(s)));
      if (s.coins < cost) return { ...s, toast: toast(`The parts cost ${money(cost)}`) };
      const condition = Math.max(h.condition, Math.round(60 + 40 * score));
      return { ...s, coins: s.coins - cost, points: s.points + pts, hub: { ...h, condition, done, best, log: log(`Repaired: condition ${condition}%`) }, toast: toast(`Repaired · condition ${condition}% · ${money(cost)}${repairCut(s) ? ' (workshop power: cheaper)' : ''}`) };
    }
    case 'refuel': {
      const want = Math.max(0, Math.min(a.litres ?? HUB.tankL, HUB.tankL - h.fuel));
      if (want <= 0) return { ...s, toast: toast('The tractor’s tank is full') };
      // spilt diesel is lost: a steady pour keeps it all
      const got = Math.round(want * (0.8 + 0.2 * score) * 10) / 10;
      const p = powerOf(s.power);
      if (p.parts.fuel && p.fuel >= want) {
        return { ...s, points: s.points + pts, power: { ...p, fuel: Math.round((p.fuel - want) * 10) / 10 }, hub: { ...h, fuel: Math.round((h.fuel + got) * 10) / 10, done, best, log: log(`Refuelled ${got} L from the farm tank`) }, toast: toast(`${got} L from the farm’s diesel tank${got < want ? ` (${Math.round((want - got) * 10) / 10} L spilt)` : ''}`) };
      }
      const cost = Math.round(want * HUB.pumpPrice);
      if (s.coins < cost) return { ...s, toast: toast(`${want} L at the pump costs ${money(cost)}`) };
      return { ...s, coins: s.coins - cost, points: s.points + pts, hub: { ...h, fuel: Math.round((h.fuel + got) * 10) / 10, done, best, log: log(`Refuelled ${got} L at the pump`) }, toast: toast(`${got} L of diesel from the pump · ${money(cost)}`) };
    }
    default:
      return { ...s, hub: { ...h, done, best } };
  }
}

/* ------------------------------------------------------------------ */
/* Saving                                                               */
/* ------------------------------------------------------------------ */

const SAVE_KEY = 'lima-farming-game:v2';
const TRANSIENT: (keyof GameState)[] = ['award', 'success', 'sfx', 'fromMenu', 'back', 'byAddress', 'trialsTab', 'bizTab', 'navSeq', 'rideReq', 'modal', 'plotSelected', 'toast', 'roundsOpen', 'roundsView', 'roundsDemo', 'worldDemo', 'trialsOpen', 'roundsTrial', 'bizOpen'];

/** Design-review links (?review or ?screen) use a throwaway game so they never touch a player's save. */
export const reviewing = () => {
  const q = new URLSearchParams(window.location.search);
  return q.has('review') || q.has('screen');
};

/** Design review starts from a finished first session so every farm screen is reachable. */
export const REVIEW_BASE: Partial<GameState> = {
  onboarded: true,
  farmer: { name: 'Wanjiku', look: 0 },
  fs: { phase: 'done', at: 'first', opened: true },
  starter: 'maize',
};

/** The saved game, opened at the address in the browser's address bar (if the player may go there). */
function load(): GameState {
  if (reviewing()) return { ...initialState, ...REVIEW_BASE };
  const saved = loadSaved();
  return window.location.hash ? reducer(saved, { type: 'route', path: window.location.hash }) : saved;
}

function loadSaved(): GameState {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return initialState;
    // every farm keeps cows: a game saved without them gets the starting cows once
    const saved = giveCows(JSON.parse(raw));
    // Saves from before the farm had one owner may carry a reminder about neighbours.
    if (typeof saved.note === 'string' && /Achieng|neighbour/i.test(saved.note)) saved.note = 'Check every bed often: open Rounds.';
    // Saves from before the maize prices were real (a bag at KSh 240) take the new ones, unless the player typed their own.
    const p = saved.prices;
    if (p && p.farmgate === 12 && p.market === 24 && p.transport === 24 && p.storage === 24) saved.prices = DEFAULT_PRICES;
    // Saves from before the 3D farm was the home screen kept the classic painted farm (and every pop-up, like the
    // morning's news, opened over it): they open on the 3D farm, unless the player picked Classic in Settings.
    if (saved.view === 'classic' && !saved.viewPicked) saved.view = 'world';
    // Saves from before the starter plant pick: a farmer already on the farm grew maize first, so keeps it
    if (saved.starter === undefined && saved.fs?.phase === 'done') saved.starter = 'maize';
    return { ...initialState, ...saved, fromMenu: false, navSeq: 0, rideReq: 0, modal: null, plotSelected: false, toast: null, success: null, sfx: null, award: null, ach: achOfSave(saved.ach), roundsOpen: false, roundsView: null, roundsDemo: null, worldDemo: null, trialsOpen: false, bizOpen: false, roundsTrial: false, rounds: { ...initialState.rounds, ...(saved.rounds ?? {}) }, settings: { ...DEFAULT_SETTINGS, ...(saved.settings ?? {}), volume: volumeSettings(saved.settings?.volume) }, climate: { ...initialClimate, ...(saved.climate ?? {}) } };
  } catch {
    return initialState;
  }
}

export function clearSave() {
  try {
    window.localStorage.removeItem(SAVE_KEY);
  } catch {
    /* storage unavailable: nothing to clear */
  }
}

/** Set when another farm has been written to the phone and the game is about to reopen with it: nothing more is saved. */
let replaced = false;

/** Open a farm saved on another phone (Settings → Help & data → player code): it becomes this phone's save, and the
    game reopens with it. */
export function replaceSave(saved: Record<string, unknown>) {
  replaced = true;
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(saved));
  } catch {
    /* storage blocked: nothing to open */
  }
  window.location.hash = '';
  window.location.reload();
}

function save(state: GameState) {
  if (replaced) return;
  try {
    const copy: Partial<GameState> = { ...state };
    TRANSIENT.forEach(k => delete copy[k]);
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(copy));
  } catch {
    /* private mode or storage blocked: play continues without saving */
  }
}

/** A copy of the progress for the cloud (src/net/cloud.ts): the save, without what lasts only one visit. */
function syncToCloud(state: GameState) {
  if (replaced) return;
  const copy: Partial<GameState> = { ...state };
  TRANSIENT.forEach(k => delete copy[k]);
  cloudSave(copy, () => cloudRecords(state));
}

/** The game's state, saved to the phone. Saving waits for a short pause (the farm world changes the state many times a
    second while the farmer works), and happens at once when the game is hidden or closed. */
export function useGame() {
  const [state, send] = useReducer(reducer, undefined, load);
  // a reset replaces the whole game: partner tracking (src/partners/tracking.ts) does not count it as play
  const dispatch = useCallback((a: Action) => {
    if (a.type === 'reset') skipPartnerSignals();
    send(a);
  }, []);
  usePartnerSignals(state);
  const latest = useRef(state);
  // the state as last saved (or loaded): only a change is written
  const saved = useRef(state);
  const timer = useRef<number | undefined>(undefined);
  latest.current = state;
  const flush = () => {
    window.clearTimeout(timer.current);
    if (latest.current === saved.current) return;
    saved.current = latest.current;
    save(latest.current);
    syncToCloud(latest.current);
  };
  useEffect(() => {
    if (reviewing() || state === saved.current) return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(flush, SAVE_DELAY_MS);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);
  useEffect(() => {
    if (reviewing()) return;
    // progress already on the phone (from before cloud saving, or saved while offline) goes to the cloud too
    if (saved.current !== initialState && saved.current.onboarded) syncToCloud(saved.current);
    const now = () => {
      flush();
      cloudFlush();
    };
    const hidden = () => document.visibilityState === 'hidden' && now();
    document.addEventListener('visibilitychange', hidden);
    window.addEventListener('pagehide', now);
    return () => {
      document.removeEventListener('visibilitychange', hidden);
      window.removeEventListener('pagehide', now);
      now();
    };
  }, []);
  return [state, dispatch] as const;
}

/** How long saving waits for the state to settle. */
const SAVE_DELAY_MS = 600;
