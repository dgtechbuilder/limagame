/* The sound of each thing the player does (Web Audio, made on the phone, nothing downloaded; played on
   src/audio/ambience.ts's context and buses). The design notes are in docs/audio.md.

   Every action the player takes has its own short sound, heard the moment it happens, under the reward ding or
   fanfare (src/sfx.ts) that says it worked:

   · on the land (Settings → Sound → Farm work): seed pressed into soil, a hole dug, granules sprinkled, the sprayer,
     water poured, a crop picked, a basket of harvest set down, a sapling planted, an axe felling a tree, leaves
     rustled, feed poured into a trough, milk into a pail, eggs into a basket, a yard swept, the coop door latched,
     a crate stacked, a jar filled and its lid turned, a pan sizzling, a plate set down, diesel glugging, a wrench;
   · in the hand and on paper (Settings → Sound → Effects): coins counted, a purchase handed over, a form stamped,
     a gift given, a notebook page turned, a pencil tick, a switch flicked, a soft tap for every button, and a gentle
     "not yet" when something can't be done (only its message changed).

   Every sound is soft and short (under about half a second), jittered a little each time so repeats never grate, and
   it follows the Settings levels and the mute. Settings → Sound effects off silences the Effects ones too. */

import { core, env, hiss, hz, jit, log } from './ambience';
import { gainOf } from './volume';
import { soundOn } from '../sfx';
import type { Action, GameState } from '../state';

export type ActCue =
  // on the land
  | 'plant'
  | 'dig'
  | 'sprinkle'
  | 'spray'
  | 'pour'
  | 'pick'
  | 'basket'
  | 'tree'
  | 'chop'
  | 'rustle'
  | 'feed'
  | 'milk'
  | 'eggs'
  | 'sweep'
  | 'latch'
  | 'medicine'
  | 'crate'
  | 'jar'
  | 'cook'
  | 'serve'
  | 'glug'
  | 'ratchet'
  | 'lift'
  | 'splash'
  | 'net'
  // in the hand and on paper
  | 'coins'
  | 'buy'
  | 'stamp'
  | 'give'
  | 'page'
  | 'pencil'
  | 'switch'
  | 'tap'
  | 'nope';

/** the cues that are hands-on farm work (the Farm work level); the rest are Effects */
const LAND = new Set<ActCue>(['plant', 'dig', 'sprinkle', 'spray', 'pour', 'pick', 'basket', 'tree', 'chop', 'rustle', 'feed', 'milk', 'eggs', 'sweep', 'latch', 'medicine', 'crate', 'jar', 'cook', 'serve', 'glug', 'ratchet', 'lift', 'splash', 'net']);
export const busOf = (c: ActCue) => (LAND.has(c) ? 'work' : 'effects') as 'work' | 'effects';

/* ---------------- which sound each action makes ---------------- */

const TASK: Record<string, ActCue> = { landprep: 'dig', planting: 'plant', fertilizer: 'sprinkle', pesticides: 'spray', water: 'pour', harvest: 'pick' };
const CARE: Record<string, ActCue> = { cowFeed: 'feed', henFeed: 'feed', cowWater: 'pour', henWater: 'pour', milk: 'milk', eggs: 'eggs', pen: 'sweep', coopClean: 'sweep', closeCoop: 'latch' };

/** Actions that only show a message by design (not a refusal). */
const NOTE_ONLY = new Set<Action['type']>(['toast', 'climateTick', 'tick', 'prices', 'trialSuggest', 'dismissSuccess']);

/** The sound an action makes, or null (a screen opened, the clock ticked, or nothing happened).
    `changed`: something besides the message changed (the action worked). */
export function cueOf(a: Action, s: GameState, next: GameState, changed: boolean): ActCue | null {
  // a refusal: only the message changed (it says what is missing)
  if (!changed) return next.toast && next.toast !== s.toast && !NOTE_ONLY.has(a.type) ? 'nope' : null;
  switch (a.type) {
    // the crop's steps, by hand or through the shop
    case 'task':
      return TASK[a.step] ?? 'tap';
    case 'water':
    case 'ghWater':
      return 'pour';
    case 'ghPlant':
    case 'trialPlant':
      return 'plant';
    case 'harvest':
    case 'ghHarvest':
    case 'trialHarvest':
      return 'basket';
    // the mini forest
    case 'forestPlant':
      return 'tree';
    case 'forestSell':
      return a.kind === 'fell' ? 'chop' : 'coins';
    case 'forestKeep':
      return 'rustle';
    // the fish pond
    case 'fishCare':
      return a.id === 'water' ? 'pour' : a.id === 'net' ? 'rustle' : 'splash';
    case 'fishTask':
      return a.id === 'lime' ? 'sprinkle' : a.id === 'drain' ? 'dig' : a.id === 'screen' ? 'ratchet' : a.id === 'buy' ? 'buy' : a.id === 'dawn' ? 'page' : 'splash';
    case 'fishHarvest':
      return 'net';
    // the animals
    case 'animalCare':
      return CARE[a.id] ?? 'feed';
    case 'animalLarder':
      return 'jar';
    case 'animalFix':
    case 'animalPrevent':
    case 'prescribe':
    case 'checkFix':
    case 'treatBuy':
    case 'treatChoose':
      return 'medicine';
    // the store, the kitchen and the shop
    case 'storage':
    case 'storageSet':
      return 'crate';
    case 'process':
    case 'storeMake':
      return 'jar';
    case 'restaurantCook':
      return 'cook';
    case 'shopMeal':
      return 'serve';
    case 'carry':
      return 'lift';
    // machines
    case 'powerFuel':
      return 'glug';
    case 'tractorHub':
      return a.section === 'refuel' ? 'glug' : a.section === 'service' || a.section === 'repair' ? 'ratchet' : null;
    case 'powerLoad':
    case 'produceRemind':
    case 'produceAuto':
      return 'switch';
    // money
    case 'sell':
    case 'produceSell':
    case 'produceSellGrades':
    case 'shopSell':
    case 'completeSale':
    case 'finSell':
    case 'finWithdraw':
    case 'finDeposit':
    case 'finInvest':
    case 'collect':
    case 'redeem':
    case 'partnerSave':
    case 'achClaim':
    case 'achClaimAll':
    case 'achDaily':
    case 'levelClaim':
      return 'coins';
    case 'buy':
    case 'bizBuy':
    case 'herdBuy':
    case 'herdSet':
    case 'securityBuy':
    case 'waterBuy':
    case 'coverBuy':
      return 'buy';
    // forms signed and things booked
    case 'bookTraining':
    case 'partnerApply':
    case 'partnerPick':
    case 'bizPartner':
    case 'bizContract':
    case 'bizHireOut':
    case 'bizRun':
    case 'bizAdvise':
    case 'bizDemo':
    case 'fieldHire':
    case 'securityHire':
    case 'orgVisit':
      return 'stamp';
    case 'kakumaGive':
    case 'kakumaGiveStore':
    case 'give':
      return 'give';
    // the notebook: a new day or season, a plan made, a choice ticked
    case 'newSeason':
    case 'trialNew':
    case 'trialNextDay':
    case 'trialRecipe':
    case 'basicsRead':
    case 'tidyDay':
      return 'page';
    case 'plotSet':
    case 'trialPlan':
    case 'trialSuggest':
    case 'trialRest':
    case 'strategySet':
    case 'shedChoose':
    case 'drawPolicy':
    case 'finGoal':
    case 'checkPlan':
    case 'chooseHarvest':
    case 'csaDone':
      return 'pencil';
    default:
      // building (the farm's own "built" and "power on"), the tidy-up and site jobs (their strokes), the tractor's
      // drive (its engine), screens opening and the clock: already heard, or nothing to hear
      return null;
  }
}

/* ---------------- the sounds ---------------- */

type Core = NonNullable<ReturnType<typeof core>>;

function tone(c: Core, out: AudioNode, t: number, type: OscillatorType, f0: number, f1: number, len: number, peak: number, attack = 0.003) {
  const o = c.ac.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + len);
  const g = c.ac.createGain();
  env(g, t, peak, attack, len);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + len + 0.05);
}

/** a small struck metal or glass note (a coin, an egg's clink, a jar) */
function ting(c: Core, out: AudioNode, t: number, f: number, len: number, peak: number) {
  tone(c, out, t, 'sine', f, f, len, peak, 0.002);
  tone(c, out, t, 'sine', f * 2.76, f * 2.76, len * 0.4, peak * 0.3, 0.002);
}

/** a soft marimba note: the calm, wooden "yes" that some cues end on */
function mallet(c: Core, out: AudioNode, t: number, midi: number, peak: number) {
  const f = hz(midi);
  tone(c, out, t, 'sine', f, f, 0.35, peak, 0.004);
  tone(c, out, t, 'sine', f * 4, f * 4, 0.08, peak * 0.15, 0.002);
}

function draw(cue: ActCue, c: Core, out: AudioNode, t: number) {
  switch (cue) {
    case 'plant':
      // a seed pressed in: a soft dab into soil, the hand patting it down twice
      hiss(out, t, 0.08, 'lowpass', jit(260), 1, 0.45, 0.006);
      for (let i = 0; i < 2; i++) hiss(out, t + 0.12 + i * jit(0.09, 0.2), 0.06, 'lowpass', jit(420), 1, 0.3, 0.004);
      for (let i = 0; i < 3; i++) hiss(out, t + 0.02 + i * 0.03, 0.012, 'bandpass', jit(4000, 0.2), 3, 0.06, 0.001);
      break;
    case 'dig':
      // a spade in: the blade's bite, a heave of soil and clods falling back
      hiss(out, t, 0.05, 'bandpass', jit(1800), 2, 0.2, 0.002);
      hiss(out, t + 0.02, 0.16, 'lowpass', jit(200), 1, 0.7, 0.01);
      for (let i = 0; i < 4; i++) hiss(out, t + 0.18 + i * jit(0.04, 0.4), 0.03, 'bandpass', jit(1400, 0.3), 1.4, 0.1, 0.002);
      break;
    case 'sprinkle':
      // a handful of granules thrown: a fine falling hiss with grains bouncing
      hiss(out, t, 0.35, 'highpass', jit(5000), 0.6, 0.08, 0.05);
      for (let i = 0; i < 7; i++) hiss(out, t + 0.03 + i * jit(0.04, 0.5), 0.008, 'bandpass', jit(6500, 0.2), 4, 0.08, 0.001);
      break;
    case 'spray':
      // two pumps of the knapsack and the mist
      for (let i = 0; i < 2; i++) tone(c, out, t + i * 0.1, 'triangle', jit(800), 1150, 0.05, 0.04);
      hiss(out, t + 0.18, 0.35, 'highpass', jit(6500), 0.5, 0.11, 0.04);
      break;
    case 'pour':
      // a watering can tipped: a running splash with bubbles
      hiss(out, t, 0.45, 'bandpass', jit(1000), 0.9, 0.16, 0.06, jit(1400));
      hiss(out, t, 0.4, 'highpass', 4500, 0.6, 0.04, 0.06);
      for (let i = 0; i < 4; i++) {
        const f = jit(650, 0.3);
        tone(c, out, t + 0.05 + i * jit(0.08, 0.4), 'sine', f, f * 1.8, 0.04, 0.05, 0.002);
      }
      break;
    case 'pick':
      // a crop snapped off and the leaves shaking
      hiss(out, t, 0.025, 'bandpass', jit(2800), 3, 0.3, 0.001);
      tone(c, out, t, 'sine', jit(420), 200, 0.05, 0.16);
      hiss(out, t + 0.04, 0.2, 'bandpass', jit(3000), 1, 0.07, 0.02);
      break;
    case 'basket':
      // the harvest into a woven basket: a soft heavy bump, the weave creaking, a few things settling
      hiss(out, t, 0.14, 'lowpass', jit(180), 1, 0.55, 0.006);
      hiss(out, t + 0.02, 0.14, 'bandpass', jit(1200), 3, 0.12, 0.01);
      for (let i = 0; i < 3; i++) hiss(out, t + 0.14 + i * jit(0.05, 0.3), 0.05, 'lowpass', jit(500, 0.3), 1, 0.15, 0.004);
      break;
    case 'tree':
      // a sapling planted: the spade in, the root ball set down, soil patted round it, the leaves shaking
      hiss(out, t, 0.12, 'lowpass', jit(220), 1, 0.55, 0.008);
      hiss(out, t + 0.16, 0.12, 'lowpass', jit(150), 1.2, 0.6, 0.008);
      for (let i = 0; i < 3; i++) hiss(out, t + 0.32 + i * jit(0.08, 0.2), 0.05, 'lowpass', jit(420), 1, 0.25, 0.004);
      hiss(out, t + 0.3, 0.3, 'bandpass', jit(3200), 0.9, 0.06, 0.05);
      break;
    case 'chop':
      // an axe in timber twice, and the wood's dull ring
      for (let i = 0; i < 2; i++) {
        const d = t + i * 0.22;
        hiss(out, d, 0.02, 'highpass', 2500, 0.8, 0.25, 0.001);
        hiss(out, d, 0.12, 'bandpass', jit(700, 0.08), 4, 0.4, 0.001);
        tone(c, out, d, 'sine', jit(330, 0.05), 250, 0.12, 0.3);
      }
      hiss(out, t + 0.48, 0.2, 'lowpass', 140, 1, 0.5, 0.01);
      break;
    case 'rustle':
      // leaves brushed by the hand
      hiss(out, t, 0.3, 'bandpass', jit(3200), 0.9, 0.12, 0.06, jit(2200));
      hiss(out, t + 0.1, 0.2, 'highpass', jit(5500), 0.7, 0.04, 0.03);
      break;
    case 'splash':
      // pellets scattered on a pond: a light patter on the water, and the fish snapping them up in little plops
      hiss(out, t, 0.18, 'highpass', jit(4200), 0.7, 0.07, 0.02);
      for (let i = 0; i < 5; i++) {
        const d = t + 0.1 + i * jit(0.07, 0.4);
        const f = jit(520, 0.35);
        tone(c, out, d, 'sine', f, f * 2.2, 0.05, 0.09, 0.002);
        hiss(out, d, 0.03, 'bandpass', jit(1600, 0.3), 2, 0.05, 0.002);
      }
      break;
    case 'net':
      // a seine net drawn out: a heavy wash of water, then fish flapping in the mesh
      hiss(out, t, 0.32, 'lowpass', jit(700), 0.8, 0.28, 0.05, jit(1600));
      for (let i = 0; i < 4; i++) hiss(out, t + 0.3 + i * jit(0.06, 0.4), 0.03, 'bandpass', jit(2200, 0.3), 2.5, 0.12, 0.002);
      break;
    case 'feed':
      // feed poured into a trough: a dry rushing pour and a few grains on the wood
      hiss(out, t, 0.4, 'bandpass', jit(2600), 0.8, 0.12, 0.05, jit(1600));
      hiss(out, t + 0.02, 0.35, 'lowpass', jit(400), 1, 0.12, 0.06);
      for (let i = 0; i < 4; i++) hiss(out, t + 0.05 + i * jit(0.07, 0.5), 0.01, 'bandpass', jit(3500, 0.2), 5, 0.08, 0.001);
      break;
    case 'milk':
      // two squirts into the pail, ringing a little on the metal
      for (let i = 0; i < 2; i++) {
        hiss(out, t + i * 0.18, 0.12, 'bandpass', jit(3000), 2, 0.15, 0.006, jit(1600));
        ting(c, out, t + i * 0.18 + 0.02, jit(1150, 0.04), 0.25, 0.025);
      }
      break;
    case 'eggs':
      // eggs laid into the basket: two soft shell clinks
      for (let i = 0; i < 2; i++) {
        hiss(out, t + i * 0.12, 0.015, 'bandpass', jit(3200, 0.1), 6, 0.12, 0.001);
        tone(c, out, t + i * 0.12, 'sine', jit(1700, 0.05), 1600, 0.06, 0.05, 0.001);
      }
      hiss(out, t + 0.26, 0.12, 'bandpass', 2000, 1, 0.04, 0.02);
      break;
    case 'sweep':
      // a broom: two long strokes on the floor
      for (let i = 0; i < 2; i++) hiss(out, t + i * 0.22, 0.2, 'bandpass', jit(2400), 0.8, 0.14, 0.05, jit(4000));
      break;
    case 'latch':
      // the coop door: a wooden swing shut and the latch dropping
      hiss(out, t, 0.12, 'lowpass', 180, 1, 0.5, 0.01);
      hiss(out, t + 0.12, 0.02, 'bandpass', jit(2500, 0.1), 6, 0.2, 0.001);
      tone(c, out, t + 0.12, 'sine', jit(1400, 0.05), 1300, 0.08, 0.06, 0.001);
      break;
    case 'medicine':
      // a bottle cap unscrewed and a gentle drop of medicine
      for (let i = 0; i < 3; i++) hiss(out, t + i * 0.03, 0.01, 'bandpass', jit(4200, 0.1), 5, 0.08, 0.001);
      tone(c, out, t + 0.16, 'sine', jit(900, 0.05), jit(1500, 0.05), 0.06, 0.08, 0.002);
      ting(c, out, t + 0.2, jit(1900, 0.03), 0.3, 0.025);
      break;
    case 'crate':
      // a wooden crate set down on the stack
      hiss(out, t, 0.1, 'bandpass', jit(900), 4, 0.25, 0.002);
      hiss(out, t, 0.14, 'lowpass', jit(160), 1, 0.55, 0.004);
      tone(c, out, t, 'triangle', jit(240), 200, 0.12, 0.05);
      break;
    case 'jar':
      // filling a jar and turning its lid: a pour, then glass and a little thread of clicks
      hiss(out, t, 0.2, 'bandpass', jit(1400), 1, 0.08, 0.04);
      ting(c, out, t + 0.2, jit(2100, 0.03), 0.3, 0.04);
      for (let i = 0; i < 3; i++) hiss(out, t + 0.28 + i * 0.035, 0.01, 'bandpass', jit(5000, 0.1), 6, 0.06, 0.001);
      break;
    case 'cook':
      // onto the pan: a sizzle that rises and settles, a spoon's tap on the rim
      hiss(out, t, 0.55, 'highpass', jit(3500), 0.7, 0.09, 0.03);
      hiss(out, t, 0.5, 'bandpass', jit(6000), 1, 0.05, 0.02);
      ting(c, out, t + 0.12, jit(1300, 0.04), 0.25, 0.04);
      break;
    case 'serve':
      // a plate set down on the table and a soft "here you are"
      hiss(out, t, 0.02, 'bandpass', jit(2400, 0.1), 3, 0.15, 0.001);
      ting(c, out, t, jit(1600, 0.04), 0.3, 0.05);
      hiss(out, t, 0.08, 'lowpass', 300, 1, 0.2, 0.004);
      mallet(c, out, t + 0.14, 79, 0.08);
      break;
    case 'glug':
      // fuel from the can: three glugs
      for (let i = 0; i < 3; i++) tone(c, out, t + i * jit(0.1, 0.2), 'sine', jit(170, 0.1), jit(300, 0.1), 0.07, 0.2, 0.01);
      hiss(out, t, 0.35, 'bandpass', 600, 1, 0.05, 0.04);
      break;
    case 'ratchet':
      // the wrench: quick clicks and the tink of steel
      for (let i = 0; i < 5; i++) hiss(out, t + i * 0.034, 0.012, 'bandpass', jit(3600, 0.1), 5, 0.2, 0.001);
      ting(c, out, t + 0.19, jit(2300, 0.05), 0.15, 0.04);
      break;
    case 'lift':
      // something picked up: a soft grab and a lift
      hiss(out, t, 0.12, 'lowpass', jit(240), 1, 0.35, 0.01);
      hiss(out, t + 0.05, 0.15, 'bandpass', jit(1800), 1, 0.06, 0.03);
      break;
    case 'coins':
      // coins counted into the hand: a little cascade of small bright tings
      for (let i = 0; i < 5; i++) ting(c, out, t + i * jit(0.055, 0.3), jit(2600 + (i % 2) * 500, 0.06), 0.18, 0.05 - i * 0.006);
      hiss(out, t, 0.25, 'highpass', 7000, 0.7, 0.02, 0.02);
      break;
    case 'buy':
      // paid and handed over: two coins down on the counter, a paper bag rustle
      ting(c, out, t, jit(2400, 0.05), 0.2, 0.05);
      ting(c, out, t + 0.07, jit(2900, 0.05), 0.2, 0.04);
      hiss(out, t + 0.14, 0.2, 'bandpass', jit(2600), 0.9, 0.08, 0.03, jit(1800));
      break;
    case 'stamp':
      // a form signed and stamped: a pen's scratch and a rubber stamp's soft thud
      hiss(out, t, 0.14, 'bandpass', jit(4500), 2, 0.05, 0.02, jit(3500));
      hiss(out, t + 0.18, 0.08, 'lowpass', jit(250), 1, 0.45, 0.003);
      hiss(out, t + 0.18, 0.02, 'bandpass', 1500, 2, 0.1, 0.001);
      break;
    case 'give':
      // a parcel handed over and a warm two-note thank you
      hiss(out, t, 0.1, 'lowpass', 220, 1, 0.35, 0.008);
      hiss(out, t + 0.02, 0.15, 'bandpass', jit(2200), 1, 0.05, 0.02);
      mallet(c, out, t + 0.14, 72, 0.08);
      mallet(c, out, t + 0.26, 76, 0.08);
      break;
    case 'page':
      // a notebook page turned
      hiss(out, t, 0.22, 'bandpass', jit(2800), 0.8, 0.09, 0.07, jit(1600));
      hiss(out, t + 0.18, 0.04, 'bandpass', 1800, 1.5, 0.06, 0.004);
      break;
    case 'pencil':
      // a pencil tick in the plan
      hiss(out, t, 0.05, 'bandpass', jit(3800), 2.5, 0.06, 0.004, jit(2600));
      hiss(out, t + 0.06, 0.07, 'bandpass', jit(3200), 2.5, 0.06, 0.004, jit(4200));
      break;
    case 'switch':
      // a light switch flicked
      hiss(out, t, 0.012, 'bandpass', jit(3000, 0.05), 4, 0.2, 0.0008);
      tone(c, out, t, 'sine', jit(1800, 0.04), 1500, 0.03, 0.05, 0.001);
      break;
    case 'tap':
      // a button: a tiny soft wooden tok
      tone(c, out, t, 'sine', jit(880, 0.05), 620, 0.05, 0.05, 0.001);
      hiss(out, t, 0.008, 'bandpass', 2400, 2, 0.03, 0.0008);
      break;
    case 'nope':
      // not yet: two soft wooden notes stepping down (never a buzzer)
      mallet(c, out, t, 67, 0.07);
      mallet(c, out, t + 0.12, 62, 0.07);
      break;
  }
}

/** Play the sound of an action (once sound is running: browsers start it only after the first tap). */
export function actSound(cue: ActCue) {
  // (the taps are not written down: there are too many, and they say nothing the buttons don't)
  if (cue !== 'tap') log(`act:${cue}`);
  const bus = busOf(cue);
  if (bus === 'effects' && !soundOn()) return;
  const c = core();
  if (!c || gainOf(bus) <= 0) return;
  draw(cue, c, c.bus[bus], c.ac.currentTime + 0.005);
}

/* ---------------- a soft tap for every button ---------------- */

const TAPPABLE = 'button, [role="button"], [role="tab"], [role="menuitem"], [role="switch"], a[href], summary';
let lastTap = 0;
/** Every button pressed (by finger, mouse, key or controller) makes a tiny tap. Returns the way to stop. */
export function buttonTaps() {
  const on = (e: Event) => {
    const el = (e.target as Element | null)?.closest?.(TAPPABLE);
    if (!el || (el as HTMLButtonElement).disabled || el.getAttribute('aria-disabled') === 'true') return;
    const now = performance.now();
    if (now - lastTap < 60) return;
    lastTap = now;
    actSound('tap');
  };
  document.addEventListener('click', on, true);
  return () => document.removeEventListener('click', on, true);
}
