import { CHECK_DAYS, COMMON_PLAN, checkKey, newTrial, type Trial } from '../trials/model';
import { FULL, emptyField, needOf, type Field } from '../world/field';

/** The fields as a new farmer finds them before the locusts: four farms days from harvest, every check done. Only
    drawn, never saved: the player's own first planting starts on the bare farm. */
export function raidFarm(): { trial: Trial; field: Field } {
  const farms = 4;
  const base = newTrial(1, false, COMMON_PLAN);
  const trial: Trial = { ...base, plans: base.plans.slice(0, farms), plots: base.plots?.slice(0, farms), crops: ['maize', 'kale', 'beans', 'maize'], phase: 'growing', clock: 'fast', planted: 0, day: CHECK_DAYS + 1 };
  const field = emptyField(trial.cycle);
  trial.plans.forEach((_, f) => {
    field.marks[`${f}:prep`] = field.marks[`${f}:sow`] = FULL;
    const feed = needOf('setupFeed', trial, f);
    if (feed) field.marks[`${f}:setupFeed`] = feed;
    for (let d = 1; d <= CHECK_DAYS; d++) trial.checks[checkKey(f, d)] = { right: true, tries: 1, treated: true };
  });
  return { trial, field };
}
