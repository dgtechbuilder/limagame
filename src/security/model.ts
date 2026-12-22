/* Theft across the game: what is exposed tonight, how much each measure cuts its chance, a night's thefts (and the
   hens' predators), what is found again, and the share of the six farms' harvest and of the classic season's store
   that thieves took. No screens here (the page is Security.tsx); every number is in ./config.ts. */

import { SHOP_TABS } from '../data';
import type { Biz } from '../business/model';
import { CHECK_DAYS, harvestFarm, type Trial } from '../trials/model';
import { WATER } from '../water/config';
import { tankOf, type TankState } from '../water/model';
import { LIFE } from '../livestock/config';
import { coopOption, shedOption } from '../livestock/config';
import { lightsLit } from '../power/model';
import { lifeOf, type LifeEvent, type LifeState, type NightSceneId } from '../livestock/model';
import { roll, rollInt } from '../livestock/rand';
import { isOpen, type UnlockHost } from '../unlock/model';
import { FISH, fishOf, netDays, netTorn, takeFish, type FishState } from '../fish/model';
import { ALERT_ABOUT, LATE_HARVEST, LOCKUP, MAX_CUT, MEASURES, SECTION_OPEN, STORE_THEFT, TAKES, TARGETS, UPKEEP, WATCH_ALERT, lockOf, measureOf, type LockStep, type MeasureId, type Target } from './config';

export interface NightReport {
  /** the farm day the night ended */
  day: number;
  date: string;
  events: LifeEvent[];
  /** paid for the night's watch (a watchman, the dog's food) */
  paid: number;
}

export interface SecurityState {
  /** measures bought (kept for good) */
  owned: MeasureId[];
  /** nightly measures switched on (the watchman) */
  hired: MeasureId[];
  /** the night (totals.nights) each kept measure's next upkeep falls due */
  upkeep: Partial<Record<MeasureId, number>>;
  /** kept measures run down because their upkeep could not be paid: they do UPKEEP.worn of their cut */
  worn: MeasureId[];
  /** the share of each farm's harvest taken this cycle, from the field */
  crops: { cycle: number; share: number[] };
  /** money from a sale kept at home tonight */
  cash: number;
  /** newest first, the last 14 nights */
  reports: NightReport[];
  totals: {
    nights: number;
    thefts: number;
    lost: number;
    recovered: number;
    paid: number;
    spent: number;
    /** nights in a row with nothing lost to thieves or predators, and the longest such run */
    safe: number;
    bestSafe: number;
    /** nights with the whole evening lock-up done */
    lockedNights: number;
  };
  /** the evening lock-up done on this farm day (src/livestock's day): it guards that night only */
  lockup: { day: number; done: LockStep[] };
}

export const newSecurity = (): SecurityState => ({ owned: [], hired: [], upkeep: {}, worn: [], crops: { cycle: 0, share: [] }, cash: 0, reports: [], totals: { nights: 0, thefts: 0, lost: 0, recovered: 0, paid: 0, spent: 0, safe: 0, bestSafe: 0, lockedNights: 0 }, lockup: { day: 0, done: [] } });
export const securityOf = (x: Partial<SecurityState> | undefined): SecurityState => {
  const base = newSecurity();
  return { ...base, ...(x ?? {}), totals: { ...base.totals, ...(x?.totals ?? {}) }, crops: x?.crops ?? base.crops, lockup: x?.lockup ?? base.lockup, upkeep: x?.upkeep ?? base.upkeep, worn: x?.worn ?? base.worn };
};

/** What theft needs from the game state. */
export interface SecurityHost {
  security?: Partial<SecurityState>;
  life?: Partial<LifeState>;
  tank?: Partial<TankState>;
  /** the fish pond and its bird net (src/fish) */
  fish?: Partial<FishState>;
  trial: Trial | null;
  biz?: Biz;
  inventory: string[];
  coins: number;
  /** the classic season (Farm Moja): its harvest, where it is stored */
  stage: number;
  harvested: { bags: number; quality: number } | null;
  storage: string;
  /** the farmer's name seeds the community watch's warnings */
  farmer?: { name: string } | null;
}

/** Equipment from the Shop, which is kept in the shed. */
const EQUIPMENT = SHOP_TABS.find(t => t.id === 'equipment')!.items;
export const toolsIn = (s: Pick<SecurityHost, 'inventory'>) => s.inventory.filter(id => EQUIPMENT.some(e => e.id === id));
const toolOf = (id: string) => EQUIPMENT.find(e => e.id === id)!;

/** The farm's lights stand in for the solar security light (src/power). */
export const lightCovered = (s: SecurityHost) => lightsLit(s as Parameters<typeof lightsLit>[0]);

/** The measures working tonight (a nightly one only when switched on). `off`: ones that are not working tonight
    (a dog whose food could not be paid). */
export function activeMeasures(s: SecurityHost, off: MeasureId[] = []): MeasureId[] {
  const sec = securityOf(s.security);
  // the power system's farm lights do what a security light does (src/power)
  const lit = lightCovered(s);
  return MEASURES.filter(m => !off.includes(m.id) && (m.kind === 'once' ? sec.owned.includes(m.id) || (m.id === 'light' && lit) : sec.hired.includes(m.id))).map(m => m.id);
}
/** What the 3D farm shows (src/world): the guard dog and the security light once bought, the watchman on a night
    they're hired for. The farm's own lights don't put the security light up, though they count as one for theft. */
export const SHOWN_ON_FARM = ['dog', 'light', 'watchman'] as const;
export function shownOnFarm(s: Pick<SecurityHost, 'security'>): (typeof SHOWN_ON_FARM)[number][] {
  const sec = securityOf(s.security);
  return SHOWN_ON_FARM.filter(id => (id === 'watchman' ? sec.hired.includes(id) : sec.owned.includes(id)));
}
export const hasMeasure = (s: SecurityHost, id: MeasureId) => activeMeasures(s).includes(id);

/* ---------------- upkeep ---------------- */

/** How the upkeep's news names each measure kept for good. */
export const UPKEEP_NAME: Partial<Record<MeasureId, string>> = { fence: 'the fence', light: 'the security light', dog: 'the guard dog' };
/** The measures run down tonight, their upkeep unpaid. The farm's own lights keep the yard lit whatever the security
    light's battery. */
export function wornMeasures(s: SecurityHost): MeasureId[] {
  const sec = securityOf(s.security);
  return sec.worn.filter(id => sec.owned.includes(id) && !(id === 'light' && lightCovered(s)));
}
/** What the upkeep of the measures kept for good comes to each week. */
export const weeklyCost = (s: Pick<SecurityHost, 'security'>) => securityOf(s.security).owned.reduce((n, id) => n + (measureOf(id).weekly ?? 0), 0);
/** Nights until a kept measure's next upkeep, tonight counted as 1 (0: overdue). */
export function upkeepIn(s: Pick<SecurityHost, 'security'>, id: MeasureId): number {
  const sec = securityOf(s.security);
  const due = sec.upkeep[id];
  return due === undefined ? UPKEEP.every : Math.max(0, due - sec.totals.nights);
}

/** The share of a target's chance the measures in place cut off (they multiply), capped. A run-down one (`worn`) does
    only part of its share. */
export function cutFor(target: Target, ids: MeasureId[], worn: MeasureId[] = []): number {
  const keep = ids.reduce((k, id) => k * (1 - (measureOf(id).cut[target] ?? 0) * (worn.includes(id) ? UPKEEP.worn : 1)), 1);
  return Math.min(MAX_CUT, 1 - keep);
}
/** The measure most likely to have found a stolen thing again (for the morning's news). */
export function finderOf(target: Target, ids: MeasureId[]): MeasureId | undefined {
  return ids.filter(id => (measureOf(id).recover?.[target] ?? 0) > 0).sort((a, b) => (measureOf(b).recover?.[target] ?? 0) - (measureOf(a).recover?.[target] ?? 0))[0];
}
const FOUND: Partial<Record<MeasureId, string>> = {
  tags: 'Her brand and ear tag were known at the market: she is back.',
  gps: 'The GPS tracker showed where it went: it is back.',
  watch: 'The community watch found it: it is back.',
};
/** The chance a stolen thing is found again. */
export function recoverFor(target: Target, ids: MeasureId[]): number {
  return 1 - ids.reduce((k, id) => k * (1 - (measureOf(id).recover?.[target] ?? 0)), 1);
}
/** What the measures in place cost each night. */
export const nightlyCost = (s: SecurityHost) => activeMeasures(s).reduce((n, id) => n + (measureOf(id).nightly ?? 0), 0);

/* ---------------- the evening lock-up ---------------- */

/** The lock-up jobs done for tonight (yesterday's do not count). */
export function lockedTonight(s: Pick<SecurityHost, 'security' | 'life'>): LockStep[] {
  const l = securityOf(s.security).lockup;
  return l.day === lifeOf(s.life).day ? l.done : [];
}
/** The share tonight's lock-up cuts off a target's chance (the jobs multiply). */
export const lockCutFor = (target: Target, steps: LockStep[]) => 1 - steps.reduce((k, id) => k * (1 - (lockOf(id).cut[target] ?? 0)), 1);

export interface LockRow {
  id: LockStep | 'coop';
  icon: string;
  label: string;
  does: string;
  /** what it guards tonight, in a few words */
  guards: string;
  done: boolean;
  /** it guards what the community watch warned of tonight */
  warned: boolean;
}

/** Tonight's lock-up round: the jobs that guard something on the farm tonight, the coop first when there is one. */
export function lockRound(s: SecurityHost): LockRow[] {
  const life = lifeOf(s.life);
  const tank = tankOf(s.tank);
  const sec = securityOf(s.security);
  const done = lockedTonight(s);
  const alert = alertTonight(s);
  const rows: LockRow[] = [];
  if (coopOption(life.coop) && tank.herd.hens > 0)
    rows.push({ id: 'coop', icon: '🐔', label: 'Shut the coop', does: 'Hens in, door shut: safe from thieves, mongooses and hawks.', guards: `${tank.herd.hens} hens`, done: life.done.closeCoop === life.day, warned: alert === 'hens' });
  const fishIn = fishOf(s.fish).stocked !== null && fishOf(s.fish).fish > 0;
  const outside = [tank.herd.cows > 0 && 'the cows', !!s.trial && 'the six farms', fishIn && 'the fish pond'].filter(Boolean) as string[];
  const shed = [toolsIn(s).length > 0 && 'the tools', s.stage === 6 && !!s.harvested && 'the stored maize', !!s.biz && 'the tractor’s diesel'].filter(Boolean) as string[];
  const guards: Record<LockStep, string | null> = {
    gate: outside.length ? outside.join(', ') : null,
    shed: shed.length ? shed.join(', ') : null,
    tap: tank.level > 1500 ? `${Math.round(tank.level).toLocaleString('en-US')} L in the tank` : null,
    cash: sec.cash > 0 ? 'money from today’s sale' : null,
  };
  for (const l of LOCKUP) {
    const g = guards[l.id];
    if (g) rows.push({ id: l.id, icon: l.icon, label: l.label, does: l.does, guards: g, done: done.includes(l.id), warned: !!alert && (l.cut[alert] ?? 0) > 0 });
  }
  return rows;
}

/** Theft is part of the farm from the day the animals are (day 2). */
export const theftOpen = (s: Pick<SecurityHost, 'life'>) => lifeOf(s.life).day >= LIFE.startDay;

/* ---------------- the community watch's warning ---------------- */

const ALERTABLE = Object.keys(ALERT_ABOUT) as Target[];

/** What a gang is after in the area tonight (the farm day's warning), or null on a night with none. The same farmer
    and day always give the same answer, so the warning in the morning is the night the thieves come. */
export function alertTonight(s: Pick<SecurityHost, 'life' | 'farmer'>): Target | null {
  if (!theftOpen(s)) return null;
  const day = lifeOf(s.life).day;
  if (day < WATCH_ALERT.fromDay) return null;
  const key = `${s.farmer?.name ?? 'farm'}:watch-alert:${day}`;
  if (roll(key) >= WATCH_ALERT.chance) return null;
  return ALERTABLE[rollInt(`${key}:what`, 0, ALERTABLE.length - 1)];
}

/** In the community watch: told of a warning, and out on patrol on its night. */
export const inWatch = (s: SecurityHost) => securityOf(s.security).owned.includes('watch');

export interface Exposure {
  target: Target;
  label: string;
  /** what is out there tonight, in a few words; null when there is nothing to take */
  at: string | null;
  /** tonight's chance before the measures, and after */
  base: number;
  cut: number;
  chance: number;
  /** what raises or lowers it, besides the measures */
  why: string[];
}

/** The day of the six farms' cycle (1 to 6, 7 when ripe and waiting for the harvest), as a night starts. */
export type CycleDay = number;

/** Every target, and its chance tonight. */
export function exposure(s: SecurityHost, cycleDay: CycleDay, off: MeasureId[] = []): Exposure[] {
  const ids = activeMeasures(s, off);
  const life = lifeOf(s.life);
  const tank = tankOf(s.tank);
  const herd = tank.herd;
  const coop = coopOption(life.coop);
  const shut = !!coop && life.done.closeCoop === life.day;
  // the pond's bird net torn open: birds get at the fish, and the whole animal section looks unwatched
  const fish = fishOf(s.fish);
  const torn = netTorn(fish, life.day);
  const open = torn ? SECTION_OPEN : 1;
  const openWhy = torn ? [`the pond’s bird net has been torn ${netDays(fish, life.day)} days: the animal section looks unwatched`] : [];
  const rows: Exposure[] = [];
  const locked = lockedTonight(s);
  // a gang about in the area tonight: likelier for everyone; the watch's members patrol together against it
  const alert = alertTonight(s);
  const worn = wornMeasures(s);
  const row = (target: Target, at: string | null, mult: number, why: string[], extraCut = 0) => {
    const warned = alert === target;
    const base = Math.min(0.9, TARGETS[target].base * mult * (warned ? WATCH_ALERT.rise : 1));
    const lock = lockCutFor(target, locked);
    const patrol = warned && ids.includes('watch') ? (measureOf('watch').cut[target] ?? 0) : 0;
    const cut = 1 - (1 - cutFor(target, ids, worn)) * (1 - extraCut) * (1 - lock) * (1 - patrol);
    const runDown = worn.filter(id => ids.includes(id) && (measureOf(id).cut[target] ?? 0) > 0).map(id => `${UPKEEP_NAME[id] ?? measureOf(id).name.toLowerCase()} is run down, its upkeep unpaid`);
    const notes = [...why, ...runDown, ...(warned ? [`${ALERT_ABOUT[target]!.who} about in the area tonight`] : []), ...(patrol > 0 ? ['the community watch is out on patrol'] : []), ...(lock > 0 ? ['locked up for the night'] : [])];
    rows.push({ target, label: TARGETS[target].label, at, base: at ? base : 0, cut, chance: at ? base * (1 - cut) : 0, why: at ? notes : why });
  };
  const t = s.trial;
  const ripe = !!t && t.phase === 'growing' && cycleDay >= 5;
  row('crops', ripe ? `${t!.plans.length} farm${t!.plans.length === 1 ? '' : 's'} of ripening maize` : null, cycleDay > CHECK_DAYS ? LATE_HARVEST : 1, cycleDay > CHECK_DAYS ? ['ripe and not yet harvested'] : []);
  const henWhy = coop ? (shut ? [`in the ${coop.name.toLowerCase()}, door shut`] : ['the coop door is open']) : ['no coop: they roost in the trees'];
  row('hens', herd.hens > 0 ? `${herd.hens} hens` : null, (coop ? 1 : 1.8) * open, [...henWhy, ...openWhy], shut ? coop!.theft : 0);
  row('predators', herd.hens > 0 ? `${herd.hens} hens` : null, (coop ? 1 : 1.5) * open, [...henWhy, ...openWhy], shut ? coop!.predators : 0);
  const shed = shedOption(life.shed);
  row('cows', herd.cows > 0 ? `${herd.cows} cow${herd.cows === 1 ? '' : 's'}` : null, open, [...(shed ? [`in the ${shed.name.toLowerCase()}`] : []), ...openWhy], shed?.theft ?? 0);
  const fishIn = fish.stocked !== null && fish.fish > 0 ? `${fish.fish} tilapia in the pond` : null;
  row('fish', fishIn, open * (fish.grams >= FISH.harvestG / 2 ? 1.5 : 1), [...(fish.grams >= FISH.harvestG / 2 ? ['the fish are big enough to sell'] : []), ...openWhy]);
  row('birds', torn ? fishIn : null, 1, torn ? [`a hole in the net: ${netDays(fish, life.day)} days unchecked`] : []);
  const tools = toolsIn(s);
  row('tools', tools.length ? `${tools.length} tool${tools.length === 1 ? '' : 's'} in the shed` : null, 1, []);
  const stored = s.stage === 6 && !!s.harvested;
  row('store', stored ? `${s.harvested!.bags} bags in ${s.storage === 'home' ? 'home storage' : s.storage === 'hermetic' ? 'hermetic bags at home' : s.storage === 'silo' ? 'a metal silo' : s.storage === 'coop' ? 'the co-op warehouse' : 'cold storage'}` : null, stored ? (STORE_THEFT[s.storage] ?? 0.06) / STORE_THEFT.home : 1, stored && s.storage !== 'home' && s.storage !== 'hermetic' ? [s.storage === 'silo' ? 'a locked silo' : 'a guarded warehouse'] : []);
  const sec = securityOf(s.security);
  row('cash', sec.cash > 0 ? 'money from today’s sale' : null, 1, []);
  const dry = t?.forecast === 'dry';
  row('water', tank.level > 1500 ? `${Math.round(tank.level).toLocaleString('en-US')} L in the tank` : null, dry ? 2.5 : 1, dry ? ['a dry season: water is short for everyone'] : []);
  row('diesel', s.biz ? 'the business tractor’s tank' : null, 1, []);
  return rows;
}

/** The strongest measure not yet in place against a target: the tip after a theft. */
export function bestAgainst(s: SecurityHost, target: Target, off: MeasureId[] = []): string | undefined {
  const ids = activeMeasures(s, off);
  const best = MEASURES.filter(m => !ids.includes(m.id) && (m.cut[target] ?? 0) > 0 && (!m.needs || s.biz) && isOpen(s as UnlockHost, MEASURES.indexOf(m))).sort((a, b) => (b.cut[target] ?? 0) - (a.cut[target] ?? 0))[0];
  if (target === 'hens' || target === 'predators') {
    const l = lifeOf(s.life);
    if (!l.coop) return 'Build a coop and shut its door every night (Animals › Coop).';
    if (l.done.closeCoop !== l.day) return 'Shut the coop door every night (Animals › Today).';
  }
  // a measure in place but run down, its upkeep unpaid: paying it is the quickest fix
  const worn = wornMeasures(s).filter(id => ids.includes(id) && (measureOf(id).cut[target] ?? 0) > 0)[0];
  if (worn && target !== 'birds') return `Pay the upkeep of ${UPKEEP_NAME[worn] ?? measureOf(worn).name.toLowerCase()} (Security › Protect): run down, it guards half as well.`;
  // a lock-up job that guards it and was not done tonight: the cheapest fix there is
  const job = LOCKUP.filter(l => (l.cut[target] ?? 0) > 0 && !lockedTonight(s).includes(l.id)).sort((a, b) => (b.cut[target] ?? 0) - (a.cut[target] ?? 0))[0];
  if (job && (target === 'tools' || target === 'water' || target === 'cash' || target === 'cows' || target === 'diesel'))
    return `${job.label} every evening (Security › Lock up)${best ? `. A ${best.name.toLowerCase()} helps too` : ''}.`;
  if (target === 'birds') return 'Mend the bird net over the pond, then check it every day (Fish pond › Today).';
  if ((target === 'fish' || target === 'hens' || target === 'predators' || target === 'cows') && netTorn(fishOf(s.fish), lifeOf(s.life).day))
    return `Mend the pond’s bird net: the torn net leaves the whole animal section open (Fish pond › Today)${best ? `. A ${best.name.toLowerCase()} helps too` : ''}.`;
  if (target === 'crops') return `Harvest on time${best ? `, and a ${best.name.toLowerCase()} cuts the risk by ${Math.round((best.cut.crops ?? 0) * 100)}%` : ''}.`;
  if (target === 'store') return 'Store the harvest in the co-op warehouse, and lock the store.';
  return best ? `${best.name} cuts this risk by ${Math.round((best.cut[target] ?? 0) * 100)}%.` : undefined;
}

/** The share of the classic season's stored maize thieves take, where it is kept and with the measures in place. */
export const storeTheftShare = (s: SecurityHost) => (theftOpen(s) ? (STORE_THEFT[s.storage] ?? STORE_THEFT.home) * (1 - cutFor('store', activeMeasures(s), wornMeasures(s))) : 0);

/** The share of each farm's harvest taken from the field this cycle. */
export const cropsTaken = (s: SecurityHost, cycle: number): number[] => {
  const c = securityOf(s.security).crops;
  return c.cycle === cycle ? c.share : [];
};

/** What a litre stolen from the tank is worth: what a bowser's load costs a litre to put back. */
const WATER_PER_L = WATER.transported.price / WATER.transported.litres;

/** The picture the morning dialog shows for a theft of each kind. */
const SCENE: Partial<Record<Target, NightSceneId>> = { crops: 'crops', hens: 'henThief', predators: 'mongoose', cows: 'cowThief', fish: 'fishThief', birds: 'pondBirds', tools: 'shed', cash: 'house', water: 'water', diesel: 'diesel' };

/** One night's thefts (and predators). Pays the night's watch first. */
export function theftNight<S extends SecurityHost>(s: S, seed: string, cycleDay: CycleDay, date: string): { state: S; events: LifeEvent[]; paid: number } {
  if (!theftOpen(s)) return { state: s, events: [], paid: 0 };
  // the whole evening lock-up done before this night (counted for the Security page)
  const round = lockRound(s);
  const lockedUp = round.length > 0 && round.every(r => r.done);
  let sec = securityOf(s.security);
  const events: LifeEvent[] = [];
  let coins = s.coins;
  // the night's watch is paid first: a watchman who cannot be paid does not come
  let paid = 0;
  const off: MeasureId[] = [];
  for (const id of [...sec.owned, ...sec.hired]) {
    const m = measureOf(id);
    if (!m.nightly) continue;
    if (m.kind === 'nightly' && !sec.hired.includes(id)) continue;
    if (coins >= m.nightly) {
      coins -= m.nightly;
      paid += m.nightly;
    } else if (m.kind === 'nightly') {
      sec = { ...sec, hired: sec.hired.filter(x => x !== id) };
      events.push({ kind: 'cost', text: `There was no money to pay the ${m.name.toLowerCase()}: he did not come.` });
    } else {
      // a measure kept for good but fed each night (the dog): unfed, she does not watch tonight
      off.push(id);
      events.push({ kind: 'cost', text: `There was no money for the ${m.name.toLowerCase()}’s food: she went off to find her own and did not watch the farm.` });
    }
  }
  // the upkeep of what is kept for good, each UPKEEP.every nights; one that cannot be paid runs down and is tried
  // again each night after
  const night = sec.totals.nights + 1;
  const upkeep = { ...sec.upkeep };
  let worn = [...sec.worn];
  for (const id of sec.owned) {
    const m = measureOf(id);
    if (!m.weekly) continue;
    const due = upkeep[id];
    // a measure bought before upkeep came in: its first upkeep a week from tonight
    if (due === undefined) {
      upkeep[id] = night + UPKEEP.every;
      continue;
    }
    if (night < due) continue;
    const name = UPKEEP_NAME[id] ?? m.name.toLowerCase();
    if (coins >= m.weekly) {
      coins -= m.weekly;
      paid += m.weekly;
      upkeep[id] = night + UPKEEP.every;
      if (worn.includes(id)) {
        worn = worn.filter(x => x !== id);
        events.push({ kind: 'fixed', text: `The upkeep of ${name} is paid: it guards the farm fully again.` });
      }
    } else if (!worn.includes(id)) {
      worn.push(id);
      events.push({ kind: 'cost', text: `There was no money for the upkeep of ${name} (${m.upkeep}): ${m.worn}. It guards half as well until the upkeep is paid.` });
    }
  }
  sec = { ...sec, upkeep, worn };
  let next = { ...s, coins, security: sec } as S;
  const ids = activeMeasures(next, off);
  let tank = tankOf(next.tank);
  const herd = { ...tank.herd };
  let inventory = next.inventory;
  let crops = sec.crops.cycle === (next.trial?.cycle ?? -1) ? [...sec.crops.share] : [];
  let lost = 0;
  let recovered = 0;
  let thefts = 0;
  for (const x of exposure(next, cycleDay, off)) {
    if (!x.at || x.chance <= 0 || x.target === 'store') continue;
    if (roll(`${seed}:theft:${x.target}`) >= x.chance) continue;
    const tip = bestAgainst(next, x.target, off);
    const back = x.target !== 'predators' && x.target !== 'birds' && x.target !== 'cash' && x.target !== 'water' && x.target !== 'fish' && roll(`${seed}:back:${x.target}`) < recoverFor(x.target, ids);
    const take = (n: readonly [number, number]) => rollInt(`${seed}:take:${x.target}`, n[0], n[1]);
    let text = '';
    let value = 0;
    switch (x.target) {
      case 'crops': {
        const t = next.trial!;
        const farm = rollInt(`${seed}:farm`, 0, t.plans.length - 1);
        const pct = take(TAKES.crops);
        if (!back) {
          while (crops.length < t.plans.length) crops.push(0);
          crops[farm] = Math.min(0.5, crops[farm] + pct / 100);
        }
        text = `Thieves cut ${pct}% of the cobs on Farm ${farm + 1} in the night.`;
        value = Math.round((Math.max(0, harvestFarm(t, farm).income) * pct) / 100);
        break;
      }
      case 'hens':
      case 'predators': {
        const n = Math.min(herd.hens, take(x.target === 'hens' ? TAKES.hens : TAKES.predators));
        if (!back) herd.hens -= n;
        value = n * LIFE.price.hen;
        text = x.target === 'hens' ? `${n} hen${n === 1 ? ' was' : 's were'} stolen in the night.` : `A mongoose got into the hens: ${n} lost.`;
        break;
      }
      case 'cows': {
        if (!back) herd.cows -= 1;
        value = LIFE.price.cow;
        text = 'A cow was led away from the pen in the night.';
        break;
      }
      case 'fish':
      case 'birds': {
        const f = fishOf(next.fish);
        const n = Math.min(f.fish, take(x.target === 'fish' ? TAKES.fish : TAKES.birds));
        next = { ...next, fish: takeFish(f, n) };
        value = Math.round(((n * f.grams) / 1000) * FISH.pricePerKg);
        text =
          x.target === 'fish'
            ? `Thieves dragged a net through the fish pond in the night: ${n} tilapia gone.`
            : `Birds got in through the torn net: a heron and the kingfishers flew off with ${n} fish.`;
        break;
      }
      case 'tools': {
        const have = toolsIn(next);
        const id = have[rollInt(`${seed}:tool`, 0, have.length - 1)];
        if (!back) {
          const i = inventory.indexOf(id);
          inventory = inventory.filter((_, k) => k !== i);
        }
        value = toolOf(id).price;
        text = `Someone broke into the shed: the ${toolOf(id).name.toLowerCase()} is gone.`;
        break;
      }
      case 'cash': {
        const pct = take(TAKES.cash);
        value = Math.min(next.coins, Math.round((sec.cash * pct) / 100));
        coins = next.coins - value;
        next = { ...next, coins };
        text = `Thieves broke into the house and took ${pct}% of the sale’s cash.`;
        break;
      }
      case 'water': {
        const litres = Math.min(Math.round(tank.level), take(TAKES.water));
        tank = { ...tank, level: tank.level - litres };
        text = `${litres.toLocaleString('en-US')} L were drawn off the tank in the night.`;
        value = Math.round(litres * WATER_PER_L);
        break;
      }
      case 'diesel': {
        value = take(TAKES.diesel);
        if (!back) next = { ...next, coins: Math.max(0, next.coins - value) };
        text = 'Diesel was siphoned from the business tractor.';
        break;
      }
    }
    thefts += 1;
    if (back) {
      recovered += value;
      const finder = finderOf(x.target, ids);
      events.push({ kind: 'recovered', text: `${text} ${(finder && FOUND[finder]) ?? 'It was found again: it is back.'}`, scene: SCENE[x.target] });
    } else {
      lost += value;
      events.push({ kind: x.target === 'predators' || x.target === 'birds' ? 'predator' : 'theft', text, value: value || undefined, tip, scene: SCENE[x.target] });
    }
  }
  const safeNight = !events.some(e => e.kind === 'theft' || e.kind === 'predator');
  const t = next.trial;
  sec = securityOf(next.security);
  sec = {
    ...sec,
    cash: 0,
    crops: t ? { cycle: t.cycle, share: crops } : sec.crops,
    totals: {
      ...sec.totals,
      nights: sec.totals.nights + 1,
      thefts: sec.totals.thefts + thefts,
      lost: sec.totals.lost + lost,
      recovered: sec.totals.recovered + recovered,
      paid: sec.totals.paid + paid,
      // a safe night: nothing taken that stayed taken (a theft found again the same night still counts as safe)
      safe: safeNight ? sec.totals.safe + 1 : 0,
      bestSafe: Math.max(sec.totals.bestSafe, safeNight ? sec.totals.safe + 1 : 0),
      lockedNights: sec.totals.lockedNights + (lockedUp ? 1 : 0),
    },
  };
  void date;
  return { state: { ...next, inventory, security: sec, tank: { ...tank, herd } }, events, paid };
}

/** At the six farms' harvest: each farm's bags, income and profit, less what thieves took from the field. */
export function harvestLessTheft<R extends { bags: number; income: number; profit: number }>(results: R[], share: number[]): { results: (R & { stolen?: number })[]; bags: number; value: number } {
  let bags = 0;
  let value = 0;
  const out = results.map((r, i) => {
    const k = share[i] ?? 0;
    if (!k) return r;
    const b = Math.round(r.bags * k);
    const v = Math.round(r.income * k);
    bags += b;
    value += v;
    return { ...r, bags: r.bags - b, income: r.income - v, profit: r.profit - v, stolen: k };
  });
  return { results: out, bags, value };
}
