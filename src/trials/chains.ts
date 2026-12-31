/* What leads to what on a farm: three things the player chooses (water, soil cover, pest control) and the problems
   each one makes more or less likely over the six days. The chances come straight from the odds the game itself draws
   with (weightsFor and extraWeightsFor in model.ts), so the view can't say one thing and the farm do another. It adds
   no farming facts and changes no odds. */

import { CHECK_DAYS, COMMON_PLAN, WATER_NEED, cropHazard, cropOf, extraWeightsFor, optionOf, waterTotal, weightsFor, type StepKey, type Trial, type TrialHazard } from './model';

export type Cause = 'water' | 'cover' | 'pests';

type Farm = Pick<Trial, 'forecast' | 'plans' | 'guided' | 'crops'>;

/** The problems each choice moves, in the order they are shown. */
const LEADS: Record<Cause, TrialHazard[]> = {
  water: ['drought', 'flood'],
  cover: ['weeds', 'erosion'],
  pests: ['armyworm', 'virus'],
};

/** The chance, 0 to 1, that each problem shows at least once in the six days, for this farm's plan and season. */
export function seasonChances(t: Farm, farm: number): Partial<Record<TrialHazard, number>> {
  const p = t.plans[farm];
  const none: Partial<Record<TrialHazard, number>> = {};
  const day1 = (h: TrialHazard, x: number) => (none[h] = (none[h] ?? 1) * (1 - Math.max(0, Math.min(1, x))));
  for (let day = 1; day <= CHECK_DAYS; day++) {
    // a day the plan itself decides (planted or picked at the wrong time) draws nothing else
    if ((day === 1 && p.date === 'early') || (day === 3 && p.date === 'late') || (day === CHECK_DAYS && p.harvest !== 'ready')) continue;
    const w = weightsFor(p, t.forecast, day);
    const total = Object.values(w).reduce((n, x) => n + x, 0);
    for (const [h, n] of Object.entries(w) as [TrialHazard, number][]) if (h !== 'healthy') day1(h, n / total);
    if (t.guided) continue;
    const healthy = (w.healthy ?? 0) / total;
    for (const [h, n] of Object.entries(extraWeightsFor(p, t.forecast, day)) as [TrialHazard, number][]) day1(h, healthy * n);
  }
  // as the farm's crop shows them (aphids for armyworm; some problems are only maize's)
  const out: Partial<Record<TrialHazard, number>> = {};
  for (const [h, n] of Object.entries(none) as [TrialHazard, number][]) {
    const seen = cropHazard(h, cropOf(t, farm));
    if (seen !== 'healthy') out[seen] = 1 - (1 - (out[seen] ?? 0)) * n;
  }
  return out;
}

export type Risk = 'low' | 'some' | 'high';
const riskOf = (x: number): Risk => (x < 0.2 ? 'low' : x < 0.45 ? 'some' : 'high');

export interface Chain {
  cause: Cause;
  /** the plan step that changes it */
  step: StepKey;
  /** what the plan says now */
  choice: string;
  /** water only: litres a week with the rain, and what the crop needs */
  litres?: { have: number; need: number };
  leads: { hazard: TrialHazard; chance: number; risk: Risk }[];
}

/** A farm's three chains: water, soil cover, pests. */
export function chainsOf(t: Farm, farm: number): Chain[] {
  const p = t.plans[farm];
  const c = seasonChances(t, farm);
  const crop = cropOf(t, farm);
  // The bar is this farm's own chance. Only one problem shows a day, so a farm with many weeds has a little less of
  // everything else. The word rates the choice itself, with the rest of the plan held at the common way: the same
  // choice in the same season reads the same on every farm.
  const rated = (step: StepKey) => seasonChances({ ...t, plans: t.plans.map(() => ({ ...COMMON_PLAN, [step]: p[step] })) }, farm);
  const leads = (cause: Cause, step: StepKey) => {
    const r = rated(step);
    return (
    LEADS[cause]
      .map(h => cropHazard(h, crop))
      .filter(h => h !== 'healthy')
      .map(hazard => ({ hazard, chance: c[hazard] ?? 0, risk: riskOf(r[hazard] ?? 0) })));
  };
  return [
    { cause: 'water', step: 'water', choice: optionOf('water', p).label, litres: { have: waterTotal(p, t.forecast), need: WATER_NEED }, leads: leads('water', 'water') },
    { cause: 'cover', step: 'land', choice: optionOf('land', p).label, leads: leads('cover', 'land') },
    { cause: 'pests', step: 'pest', choice: optionOf('pest', p).label, leads: leads('pests', 'pest') },
  ];
}
