import { dayNumber } from '../rounds/farms';
import { CHECK_DAYS, currentDay, type Trial } from '../trials/model';
import type { Part, SubjectDef } from './types';

/* The maize plant grows through the season, and the plant examined is the one in the field today. Dean's picture of
   maize growing (2026-11-30) is cut into six stages, one per check day of the season: a young seedling, knee-high,
   tasselling, silking, the cobs filling and dry at harvest. Each stage has its own picture (src/inspect/art), placed on
   the 480 × 270 scene with its stem's foot at (250, FOOT) and its roots in the cut-away soil below, and its own parts:
   a seedling has no tassel or cob to check yet. Where a part sits and what healthy looks like move with the stage. */

export type MaizeStage = 'seedling' | 'knee' | 'tassel' | 'silk' | 'fill' | 'dry';
export const MAIZE_STAGES: MaizeStage[] = ['seedling', 'knee', 'tassel', 'silk', 'fill', 'dry'];

/** where the stem meets the soil, on the scene */
export const FOOT = 210;

export interface StagePic {
  label: string;
  /** the picture's size in pixels, and where its stem meets the soil in it */
  w: number;
  h: number;
  footX: number;
  footY: number;
  /** how tall the plant stands above the soil on the scene */
  above: number;
}

export const STAGE_PIC: Record<MaizeStage, StagePic> = {
  seedling: { label: 'Seedling', w: 152, h: 244, footX: 81, footY: 169, above: 110 },
  knee: { label: 'Knee-high', w: 180, h: 347, footX: 90, footY: 274, above: 160 },
  tassel: { label: 'Tasselling', w: 180, h: 542, footX: 97, footY: 460, above: 190 },
  silk: { label: 'Silking', w: 200, h: 627, footX: 99, footY: 546, above: 200 },
  fill: { label: 'Cobs filling', w: 203, h: 670, footX: 99, footY: 546, above: 200 },
  dry: { label: 'Dry, ready to harvest', w: 179, h: 610, footX: 90, footY: 503, above: 196 },
};

/** The picture's box on the scene for a stage, its foot at (x, foot) and `above` tall (or scaled by `k`). */
export function picBox(stage: MaizeStage, x = 250, foot = FOOT, k = 1) {
  const p = STAGE_PIC[stage];
  const s = (p.above / p.footY) * k;
  return { x: x - p.footX * s, y: foot - p.footY * s, w: p.w * s, h: p.h * s };
}

/** The plant at a check day of the season (1 to 6): one stage a day. */
export const stageOfDay = (day: number): MaizeStage => MAIZE_STAGES[Math.min(MAIZE_STAGES.length - 1, Math.max(0, day - 1))];

/** The plant in the field now: the trial's check day while it grows; cobs filling otherwise. */
export function stageNow(t: Trial | null | undefined): MaizeStage {
  if (!t || t.phase !== 'growing') return 'fill';
  const d = currentDay(t, dayNumber());
  return d >= 1 && d <= CHECK_DAYS ? stageOfDay(d) : 'fill';
}

type Spot = { x: number; y: number; z?: number; label?: string; normal?: string };
/** Each stage's plant parts: where they are on its picture, and what changes from the full list. The ground's parts
    (soil, weeds, drip line, trap, next plants) are the same at every stage. A part left out is not there yet. */
const SPOTS: Record<MaizeStage, Record<string, Spot>> = {
  seedling: {
    whorl: { x: 252, y: 128, label: 'Whorl', normal: 'The rolled young leaves in the middle are clean and whole: the growing point is down inside.' },
    upper: { x: 220, y: 120, normal: 'Bright, even green. A purple tinge on a seedling means cold soil or too little phosphorus.' },
    under: { x: 278, y: 132 },
    lower: { x: 232, y: 162, normal: 'The first leaves green to the tip; nothing cut off at the soil.' },
    stem: { x: 250, y: 192, normal: 'Firm and green right down to the soil, not cut or chewed at the base.' },
    base: { x: 252, y: 234, normal: 'A tuft of pale roots spreading out under the seedling.' },
  },
  knee: {
    whorl: { x: 248, y: 92, label: 'Whorl', normal: 'The rolled leaves in the middle are clean: no holes, no sawdust-like droppings.' },
    upper: { x: 214, y: 80 },
    under: { x: 284, y: 126 },
    lower: { x: 224, y: 142 },
    stem: { x: 250, y: 186 },
    base: { x: 254, y: 234 },
  },
  tassel: {
    tassel: { x: 249, y: 40, normal: 'Just out of the whorl, its branches opening; pollen starts in a day or two.' },
    whorl: { x: 252, y: 68 },
    upper: { x: 218, y: 72 },
    cob: { x: 241, y: 100, label: 'Ear shoots', normal: 'Small ear shoots in the leaf joints, green and firm, the silks not out yet.' },
    under: { x: 276, y: 122 },
    lower: { x: 230, y: 158 },
    stem: { x: 250, y: 186 },
    base: { x: 256, y: 234 },
  },
  silk: {
    tassel: { x: 249, y: 30, normal: 'Open and shedding yellow pollen in the morning.' },
    whorl: { x: 253, y: 60 },
    upper: { x: 222, y: 55 },
    cob: { x: 238, y: 90, normal: 'A young cob in its green husk, firm when you squeeze it.' },
    silk: { x: 257, y: 116 },
    under: { x: 226, y: 124 },
    lower: { x: 222, y: 158 },
    stem: { x: 250, y: 178 },
    brace: { x: 250, y: 206 },
    base: { x: 262, y: 234 },
  },
  fill: {
    tassel: { x: 249, y: 30, normal: 'Done shedding pollen, the branches starting to brown.' },
    whorl: { x: 253, y: 60 },
    upper: { x: 222, y: 55 },
    cob: { x: 238, y: 88 },
    silk: { x: 257, y: 113, normal: 'Brown and drying: the grains are pollinated. Fresh green silk now would mean they were not.' },
    under: { x: 226, y: 124 },
    lower: { x: 222, y: 158 },
    stem: { x: 250, y: 178 },
    brace: { x: 250, y: 206 },
    base: { x: 262, y: 234 },
  },
  dry: {
    tassel: { x: 249, y: 35, normal: 'Dry and brown: its work is done.' },
    whorl: { x: 255, y: 62, normal: 'The top leaves dry with the rest; no rot where they join the stem.' },
    upper: { x: 218, y: 68, normal: 'Straw-brown from the bottom up: at the end of the season that is right, the plant is drying for harvest.' },
    cob: { x: 243, y: 92, normal: 'Husks dry and papery, the grains hard with a dent: ready to harvest.' },
    silk: { x: 260, y: 118, normal: 'Dry and dark brown.' },
    under: { x: 228, y: 122 },
    lower: { x: 225, y: 160, normal: 'Dry and brown first, as they are the oldest.' },
    stem: { x: 250, y: 178, normal: 'Firm when you squeeze it low down; a soft, hollow stem falls over before harvest.' },
    brace: { x: 250, y: 206 },
    base: { x: 262, y: 234 },
  },
};

/** The parts on the ground round the plant, the same at every stage. */
const GROUND_PARTS = ['moisture', 'soil', 'weeds', 'drip', 'trap', 'rows'];

/** The maize check for a stage: the full list's parts that are there yet, where they are, and the early signs on them. */
export function maizeDef(full: SubjectDef, stage: MaizeStage): SubjectDef {
  const spots = SPOTS[stage];
  const parts: Part[] = full.parts
    .filter(p => GROUND_PARTS.includes(p.id) || spots[p.id])
    .map(p => {
      const s = spots[p.id];
      if (p.id === 'rows') return { ...p, at: { ...p.at, y: Math.round(ROW.foot - STAGE_PIC[stage].above * ROW.k * 0.55) } };
      if (!s) return p;
      return { ...p, label: s.label ?? p.label, normal: s.normal ?? p.normal, at: { x: s.x, y: s.y, z: s.z ?? p.at.z } };
    });
  const ids = new Set(parts.map(p => p.id));
  return {
    ...full,
    parts,
    sections: full.sections.map(sec => ({ ...sec, label: sec.label === 'Top & cob' && !ids.has('cob') ? 'The top' : sec.label, parts: sec.parts.filter(id => ids.has(id)) })).filter(sec => sec.parts.length > 0),
    early: full.early.filter(e => ids.has(e.part)),
  };
}

/** The next plant in the row: smaller, further back, its foot on the field behind. */
export const ROW = { x: 388, foot: 198, k: 0.72 };
/** Where a part of the plant is at a stage (the full list's spot when the stage has none). */
export const spotAt = (stage: MaizeStage, id: string) => SPOTS[stage][id] as { x: number; y: number } | undefined;
