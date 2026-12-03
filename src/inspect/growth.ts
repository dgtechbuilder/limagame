import { dayNumber } from '../rounds/farms';
import { CHECK_DAYS, currentDay, type Trial } from '../trials/model';
import { BEANS, CABBAGE, SPINACH, TOMATO, YAM } from './cropStages';
import { MAIZE } from './maize';
import type { Part, SubjectDef, SubjectId } from './types';

/* A crop grows through the season, and the plant examined is the one in the field today. Each crop with pictures of
   its growth (Dean's pictures, cut into stages: src/inspect/art) has a stage for each part of the season, youngest
   first. Each stage has its own picture, placed on the 480 × 270 scene with its stem's foot at (250, FOOT) and its
   roots in the cut-away soil below, and its own parts: a seedling has no flowers or fruit to check yet. Where a part
   sits and what healthy looks like move with the stage. The pictures themselves are in growthArt.ts, so the rules
   load without them (the play-tests import this in Node). */

export type Stage = string;

/** where the stem meets the soil, on the scene */
export const FOOT = 210;
/** The next plant in the row: smaller, further back, its foot on the field behind. */
export const ROW = { x: 388, foot: 198, k: 0.72 };
/** The parts on the ground round the plant, the same at every stage. */
export const GROUND_PARTS = ['moisture', 'soil', 'weeds', 'drip', 'trap', 'rows'];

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

/** A part of the plant at a stage: where it is on the scene, and its name or healthy look when they change. */
export type StageSpot = { x: number; y: number; z?: number; label?: string; normal?: string };

export interface Growth {
  /** the file names' first word in src/inspect/art (maize-seedling.webp) */
  art: string;
  /** youngest first */
  stages: Stage[];
  pic: Record<Stage, StagePic>;
  /** each stage's plant parts; a part left out is not there yet. The ground's parts are at every stage. */
  spots: Record<Stage, Record<string, StageSpot>>;
  /** the plant shown away from the season's days: the fullest, whose spots are the full list's */
  full: Stage;
  /** a section's name when a part in it is not there yet (Top & cob → The top) */
  relabel?: (label: string, ids: Set<string>) => string;
}

/** The crops drawn from pictures of their growth. Kale is still drawn by hand (src/inspect/scenes/Crops.tsx). */
export const GROWTH: Partial<Record<SubjectId, Growth>> = { plant: MAIZE, beans: BEANS, tomato: TOMATO, cabbage: CABBAGE, spinach: SPINACH, yam: YAM };

export const growthOf = (id: SubjectId | null | undefined) => (id ? GROWTH[id] : undefined);

/** The picture's box on the scene for a stage, its foot at (x, foot) and `above` tall (or scaled by `k`). */
export function picBox(g: Growth, stage: Stage, x = 250, foot = FOOT, k = 1) {
  const p = g.pic[stage];
  const s = (p.above / p.footY) * k;
  return { x: x - p.footX * s, y: foot - p.footY * s, w: p.w * s, h: p.h * s };
}

/** The plant at a check day of the season (1 to 6), the stages spread evenly over the days. */
export function stageOfDay(id: SubjectId, day: number): Stage {
  const st = GROWTH[id]!.stages;
  const d = Math.min(CHECK_DAYS, Math.max(1, day));
  return st[Math.round(((d - 1) * (st.length - 1)) / (CHECK_DAYS - 1))];
}

/** The plant in the field now: the trial's check day while it grows; the fullest plant otherwise. */
export function stageNow(id: SubjectId, t: Trial | null | undefined): Stage | null {
  const g = GROWTH[id];
  if (!g) return null;
  if (!t || t.phase !== 'growing') return g.full;
  const d = currentDay(t, dayNumber());
  return d >= 1 && d <= CHECK_DAYS ? stageOfDay(id, d) : g.full;
}

/** Where a part of the plant is at a stage. */
export const spotAt = (g: Growth, stage: Stage, id: string) => g.spots[stage]?.[id] as { x: number; y: number } | undefined;

/** Where the "next plants" part sits: on the plant beside it in the row, a little over half way up. */
export const rowsY = (g: Growth, stage: Stage) => Math.round(ROW.foot - g.pic[stage].above * ROW.k * 0.55);

/** A crop's check at a stage: the full list's parts that are there yet, where they are, and the early signs on them. */
export function growthDef(full: SubjectDef, g: Growth, stage: Stage): SubjectDef {
  const spots = g.spots[stage] ?? g.spots[g.full];
  const parts: Part[] = full.parts
    .filter(p => GROUND_PARTS.includes(p.id) || spots[p.id])
    .map(p => {
      const s = spots[p.id];
      if (p.id === 'rows') return { ...p, at: { ...p.at, y: rowsY(g, stage) } };
      if (!s) return p;
      return { ...p, label: s.label ?? p.label, normal: s.normal ?? p.normal, at: { x: s.x, y: s.y, z: s.z ?? p.at.z } };
    });
  const ids = new Set(parts.map(p => p.id));
  return {
    ...full,
    parts,
    sections: full.sections.map(sec => ({ ...sec, label: g.relabel ? g.relabel(sec.label, ids) : sec.label, parts: sec.parts.filter(id => ids.has(id)) })).filter(sec => sec.parts.length > 0),
    early: full.early.filter(e => ids.has(e.part) && (!e.stages || e.stages.includes(stage))),
  };
}
