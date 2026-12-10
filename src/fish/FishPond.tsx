import { useEffect, useRef, type Dispatch, type ReactNode } from 'react';
import { NavBar } from '../components/Nav';
import { CloseX } from '../components/Success';
import { Info } from '../learn/Info';
import { lifeOf } from '../livestock/model';
import { issueOf } from '../livestock/config';
import { ExamScene } from '../livestock/ExamScene';
import { money } from '../money';
import { act, jobWaiting } from '../onsite/model';
import { checksOf, earlyToday, plannedOf } from '../inspect/model';
import { urgentOf } from '../inspect/urgent';
import type { Action, GameState } from '../state';
import {
  CARE_IDS,
  FISH,
  STEPS,
  careDone,
  currentStep,
  feedsLeft,
  fishOf,
  kgNow,
  ready,
  stepDone,
  stepOpen,
  taskOf,
  valueNow,
  waterOverdue,
  netTorn,
  type FishState,
  type FishStep,
  type FishTab,
  type FishTask,
} from './model';

/* The Fish pond page: the tilapia pond between the farmhouse and the coop. Today (the day's care: two feeds and the
   water check, and the next training step), Training (the six aquaculture steps, in order, each job with its lesson),
   Health (the tap-on-the-body fish check, what is wrong now, jobs planned from checks) and Harvest (plate size, what
   the fish are worth, the cycles sold). Opened from the fish pond's square on the farm and from the main menu. */

type Props = { s: GameState; dispatch: Dispatch<Action>; tab?: FishTab };

const TABS: { id: FishTab; label: string; icon: string }[] = [
  { id: 'today', label: 'Today', icon: '☀️' },
  { id: 'steps', label: 'Training', icon: '📘' },
  { id: 'health', label: 'Health', icon: '🩺' },
  { id: 'harvest', label: 'Harvest', icon: '🧺' },
];

export function FishPondPage({ s, dispatch, tab: startTab }: Props) {
  const tab: FishTab = startTab ?? 'today';
  const setTab = (t: FishTab) => dispatch({ type: 'open', modal: { kind: 'fish', tab: t } });
  const close = () => dispatch({ type: 'close' });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && dispatch({ type: 'close' });
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dispatch]);
  const f = fishOf(s.fish);
  const day = lifeOf(s.life).day;
  // what is wrong now, and any fish problem showing (diagnosed and fixed in Animals › Health)
  const red = urgentOf(s, 'fish').length + lifeOf(s.life).issues.filter(i => issueOf(i.id).group === 'fish').length;
  return (
    <div className="abs settings-page lv-page fp-page" style={{ inset: 0 }} role="dialog" aria-modal="true" aria-label="Fish pond">
      <div className="scrim" onClick={close} />
      <div className="fs-panel set-panel" style={{ left: 24, top: 46, width: 826, height: 334 }}>
        <nav className="set-tabs cl-tabs" aria-label="Fish pond sections">
          <p className="set-heading lv-heading">
            Fish pond
            <span className="lv-day">Day {day}</span>
          </p>
          {TABS.map(t => (
            <button key={t.id} type="button" className={`set-tab${tab === t.id ? ' is-on' : ''}`} aria-current={tab === t.id ? 'page' : undefined} onClick={() => setTab(t.id)}>
              <i aria-hidden="true">{t.icon}</i>
              {t.label}
              {t.id === 'health' && red > 0 && <b className="lv-count">{red}</b>}
              {t.id === 'harvest' && ready(f) && <b className="lv-count fp-ready">✓</b>}
            </button>
          ))}
          <div className="set-foot lv-foot">
            <span>
              Cycle {f.cycle} · step {currentStep(f).n} of {STEPS.length}
            </span>
            <span>Numbers are estimates for learning.</span>
          </div>
        </nav>
        <section className="set-content cl-content" aria-label={TABS.find(t => t.id === tab)!.label}>
          {tab === 'today' && <Today s={s} dispatch={dispatch} go={setTab} />}
          {tab === 'steps' && <Training s={s} dispatch={dispatch} />}
          {tab === 'health' && <Health s={s} dispatch={dispatch} />}
          {tab === 'harvest' && <Harvest s={s} dispatch={dispatch} />}
        </section>
      </div>
      <NavBar horizontal onBack={close} style={{ right: 62, top: 8 }} />
      <CloseX className="page-x" onClick={close} />
      <p className="set-title-bar">
        <span aria-hidden="true">🐟</span> Fish pond · <b>{TABS.find(t => t.id === tab)!.label}</b>
      </p>
      {netTorn(f, day) && tab !== 'health' ? (
        <p className="fp-alarm" role="alert">
          The bird net is torn: birds are taking fish, and thieves eye the animals. Mend it today.
        </p>
      ) : (
        waterOverdue(f, day) &&
        tab !== 'health' && (
          <p className="fp-alarm" role="alert">
            The fish are gasping at dawn: check the water today.
          </p>
        )
      )}
    </div>
  );
}

function Btn({ children, onClick, disabled, label, tone }: { children: ReactNode; onClick: () => void; disabled?: boolean; label?: string; tone?: 'go' | 'quiet' }) {
  return (
    <button type="button" className={`lv-btn${tone ? ` is-${tone}` : ''}`} onClick={onClick} disabled={disabled} aria-label={label}>
      {children}
    </button>
  );
}

function Meter({ value, label }: { value: number; label: string }) {
  const tone = value >= 70 ? 'good' : value >= 40 ? 'mid' : 'bad';
  return (
    <span className={`lv-meter is-${tone}`} role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value)}>
      <span style={{ width: `${Math.max(3, Math.min(100, value))}%` }} />
    </span>
  );
}

/** The first job of the training still to do this cycle (the daily care counts once it was done once). */
function nextTask(f: FishState): FishTask | null {
  for (const st of STEPS) {
    if (stepDone(f, st.id)) continue;
    return st.tasks.find(t => !f.done.includes(t.id)) ?? null;
  }
  return null;
}

/** One job of the training, as a row: what to do (or its lesson once done) and its button. */
function TaskRow({ s, dispatch, t, step }: { s: GameState; dispatch: Dispatch<Action>; t: FishTask; step: FishStep }) {
  const f = fishOf(s.fish);
  const day = lifeOf(s.life).day;
  const open = stepOpen(f, step.id);
  const done = f.done.includes(t.id);
  const earlier = step.tasks.slice(0, step.tasks.indexOf(t)).find(x => x.kind === 'once' && !f.done.includes(x.id));
  let right: ReactNode;
  if (t.kind === 'once') {
    if (done) right = <span className="lv-done" aria-label={`${t.label}: done`}>✓ Done</span>;
    else if (!open || earlier || (t.id === 'dawn' && f.stocked === null)) right = <span className="lv-done is-later">Not yet</span>;
    else if (jobWaiting(s, `fish:${t.id}`)) right = <span className="lv-done is-later" aria-label={`${t.label}: on your jobs list`}>🚶 On your list</span>;
    else
      right = (
        <Btn tone="go" disabled={s.coins < t.cost} onClick={() => act(s, dispatch, { type: 'fishTask', id: t.id as never })} label={`${t.label}${t.cost ? ` for ${money(t.cost)}` : ''}`}>
          Do it{t.cost ? ` · ${money(t.cost)}` : ''}
        </Btn>
      );
  } else if (t.kind === 'care') {
    const id = t.id as (typeof CARE_IDS)[number];
    if (f.stocked === null || f.fish <= 0) right = <span className="lv-done is-later">After stocking</span>;
    else if (careDone(f, id, day)) right = <span className="lv-done" aria-label={`${t.label}: done today`}>✓ Done today</span>;
    else if (jobWaiting(s, `fish:${id}`)) right = <span className="lv-done is-later" aria-label={`${t.label}: on your jobs list`}>🚶 On your list</span>;
    else {
      // a torn net is mended, for twine and a patch
      const mend = id === 'net' && netTorn(f, day);
      const cost = mend ? FISH.mendCost : t.cost;
      right = (
        <Btn tone="go" disabled={s.coins < cost} onClick={() => act(s, dispatch, { type: 'fishCare', id })} label={`${mend ? 'Mend the torn bird net' : t.label}${cost ? ` for ${money(cost)}` : ''}`}>
          {mend ? 'Mend' : id === 'water' || id === 'net' ? 'Check' : 'Feed'}
          {cost ? ` · ${money(cost)}` : ''}
        </Btn>
      );
    }
  } else if (t.kind === 'exam') {
    if (done) right = <span className="lv-done" aria-label={`${t.label}: done`}>✓ Done</span>;
    else if (!open || f.stocked === null) right = <span className="lv-done is-later">Not yet</span>;
    else
      right = (
        <Btn tone="go" onClick={() => dispatch({ type: 'open', modal: { kind: 'checks', subject: 'fish' } })} label="Examine a fish">
          🔍 Examine
        </Btn>
      );
  } else {
    const can = open && ready(f);
    right = can ? (
      <Btn tone="go" onClick={() => act(s, dispatch, { type: 'fishHarvest' })} label={`Net and sell the fish for ${money(valueNow(f))}`}>
        Net and sell · {money(valueNow(f))}
      </Btn>
    ) : (
      <span className="lv-done is-later">{f.stocked === null ? 'Not yet' : `At ${FISH.harvestG} g`}</span>
    );
  }
  return (
    <div className={`lv-job${done ? ' is-done' : ''}`} data-task={t.id}>
      <span className="lv-job-text">
        <b>
          {t.label}
          <Info term={t.term} size={14} />
        </b>
        <small>{done ? `✓ ${t.tip}` : t.does}</small>
      </span>
      {right}
    </div>
  );
}

/* ---------------- Today ---------------- */

function Today({ s, dispatch, go }: { s: GameState; dispatch: Dispatch<Action>; go: (t: FishTab) => void }) {
  const f = fishOf(s.fish);
  const day = lifeOf(s.life).day;
  const next = nextTask(f);
  const step = currentStep(f);
  const toPlate = f.stocked === null ? 0 : ((f.grams - FISH.startG) / (FISH.harvestG - FISH.startG)) * 100;
  return (
    <div className="lv-today">
      <div className="cl-tiles">
        <div className="cl-tile">
          <p className="cl-tile-label">Fish in the pond</p>
          <p className="cl-tile-value">{f.fish}</p>
          <p className="cl-tile-sub">{f.stocked === null ? 'Empty: stock it in step 2' : f.fish <= 0 ? 'Empty: every fish netted · buy fingerlings' : `Nile tilapia · ${f.lost} lost`}</p>
        </div>
        <div className={`cl-tile${ready(f) ? ' is-good' : ''}`}>
          <p className="cl-tile-label">An average fish</p>
          <p className="cl-tile-value">{f.stocked === null ? '–' : `${f.grams} g`}</p>
          <Meter value={toPlate} label={`Grown to plate size: ${Math.round(Math.max(0, toPlate))}%`} />
          <p className="cl-tile-sub">{f.stocked === null ? `Plate size is ${FISH.harvestG} g` : ready(f) ? 'Plate size: ready to harvest' : `${feedsLeft(f)} feeds to ${FISH.harvestG} g`}</p>
        </div>
        <div className="cl-tile">
          <p className="cl-tile-label">Worth now</p>
          <p className="cl-tile-value">{money(valueNow(f))}</p>
          <p className="cl-tile-sub">
            {kgNow(f)} kg at {money(FISH.pricePerKg)}/kg
          </p>
        </div>
        <div className="cl-tile">
          <p className="cl-tile-label">Training</p>
          <p className="cl-tile-value">
            Step {step.n} of {STEPS.length}
          </p>
          <p className="cl-tile-sub">
            {step.label} ·{' '}
            <button type="button" className="set-link cl-inline" onClick={() => go('steps')}>
              See all
            </button>
          </p>
        </div>
      </div>
      <div className="lv-jobs">
        <div className="lv-col">
          <p className="set-title">The fish’s day{f.stocked !== null ? ` · ${CARE_IDS.filter(id => careDone(f, id, day)).length} of ${CARE_IDS.length} done` : ''}</p>
          {CARE_IDS.map(id => (
            <TaskRow key={id} s={s} dispatch={dispatch} t={taskOf(id)} step={STEPS.find(x => x.tasks.some(t => t.id === id))!} />
          ))}
        </div>
        <div className="lv-col">
          <p className="set-title">Next in your training</p>
          {next ? (
            <>
              <TaskRow s={s} dispatch={dispatch} t={next} step={STEPS.find(x => x.tasks.includes(next))!} />
              <p className="cl-tip fp-why">
                <b>
                  Step {step.n}: {step.label}.
                </b>{' '}
                {step.purpose}.
              </p>
            </>
          ) : (
            <p className="cl-tip">Every step done this cycle: net the fish at {FISH.harvestG} g in Harvest.</p>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------------- Training ---------------- */

function Training({ s, dispatch }: { s: GameState; dispatch: Dispatch<Action> }) {
  const f = fishOf(s.fish);
  const now = currentStep(f);
  const box = useRef<HTMLDivElement>(null);
  // open on the step the pond is on
  useEffect(() => {
    box.current?.querySelector<HTMLElement>('.fp-step.is-now')?.scrollIntoView({ block: 'nearest' });
  }, []);
  return (
    <div className="fp-steps" ref={box}>
      <ol className="fp-rail" aria-label="The six steps">
        {STEPS.map(st => {
          const done = stepDone(f, st.id);
          return (
            <li key={st.id} className={`${done ? 'is-done' : ''}${st.id === now.id ? ' is-now' : ''}`} aria-current={st.id === now.id ? 'step' : undefined}>
              <span className="fp-num">{done ? '✓' : st.n}</span>
              {st.label}
            </li>
          );
        })}
      </ol>
      <p className="cl-tip fp-lead">
        Fish farming in six steps, like a crop’s season: prepare the pond, stock it, feed and watch the water every day, check the fish, then harvest. After the harvest the pond is drained and
        the next cycle starts at step 1.
      </p>
      {STEPS.map(st => {
        const done = stepDone(f, st.id);
        const open = stepOpen(f, st.id);
        return (
          <section key={st.id} className={`fp-step${done ? ' is-done' : ''}${st.id === now.id ? ' is-now' : ''}${open ? '' : ' is-locked'}`} aria-label={`Step ${st.n}: ${st.label}`}>
            <p className="set-title fp-step-head">
              <span aria-hidden="true">{st.icon}</span> Step {st.n} · {st.label}
              <small>{done ? '✓ Done this cycle' : open ? st.purpose : `After step ${st.n - 1}`}</small>
            </p>
            {st.tasks.map(t => (
              <TaskRow key={t.id} s={s} dispatch={dispatch} t={t} step={st} />
            ))}
          </section>
        );
      })}
    </div>
  );
}

/* ---------------- Health ---------------- */

function Health({ s, dispatch }: { s: GameState; dispatch: Dispatch<Action> }) {
  const f = fishOf(s.fish);
  const day = lifeOf(s.life).day;
  const red = urgentOf(s, 'fish');
  const last = checksOf(s.checks).full.fish;
  const planned = plannedOf(s.checks).filter(p => p.subject === 'fish');
  const l = lifeOf(s.life);
  const sick = l.issues.filter(i => issueOf(i.id).group === 'fish');
  const health = l.health.fish;
  return (
    <div className="lv-health">
      <div className="lv-checks" role="group" aria-label="Full checks">
        <button type="button" className={`lv-check is-big${last === day ? ' is-done' : ''}`} onClick={() => dispatch({ type: 'open', modal: { kind: 'checks', subject: 'fish' } })}>
          <span className="lv-check-pic fp-pic" aria-hidden="true">
            <ExamScene subject="fish" marks={new Set(red.map(u => u.mark))} early={earlyToday(s.checks, 'fish', day).map(e => e.id)} />
          </span>
          <span>
            <em className="lv-check-go">🔍 Tap to examine</em>
            <b>Examine the fish</b>
            <small>
              Net one fish and tap each part: eyes, gills, fins, skin, then the water round it. {last === day ? '✓ Checked today.' : last ? `Last checked on day ${last}.` : 'Not checked yet.'}
              {f.stocked === null ? ' The pond is empty: the check practises on a fish from the hatchery.' : ''}
            </small>
          </span>
        </button>
      </div>
      {sick.length > 0 && (
        <>
          <p className="set-title lv-sub">A problem showing · fish health {Math.round(health)}/100</p>
          {sick.map(i => (
            <div key={i.id} className="lv-job">
              <span className="lv-job-text">
                <b className="fp-red">What you see (since day {i.since})</b>
                <small>{issueOf(i.id).signs}</small>
              </span>
              <Btn tone="go" onClick={() => dispatch({ type: 'open', modal: { kind: 'animals', tab: 'health' } })} label="Examine and choose the fix in Animals, Health">
                Choose the fix
              </Btn>
            </div>
          ))}
        </>
      )}
      <p className="set-title lv-sub">Needs you now</p>
      {red.length === 0 ? (
        <p className="cl-tip">Nothing red: the fish are fed and the water was checked.</p>
      ) : (
        red.map(u => (
          <div key={u.mark} className="lv-job">
            <span className="lv-job-text">
              <b className="fp-red">{u.title}</b>
              <small>{u.see}</small>
            </span>
          </div>
        ))
      )}
      {planned.length > 0 && (
        <>
          <p className="set-title lv-sub">Planned from your checks</p>
          {planned.map(p => (
            <div key={p.early.id} className={`lv-job${p.day < day ? ' is-late' : ''}`}>
              <span className="lv-job-text">
                <b>
                  <span className="cl-where">{p.day < day ? `Overdue · day ${p.day}` : p.day === day ? 'Today' : `Day ${p.day}`}</span> {p.early.fix.label}
                </b>
                <small>
                  {p.early.title}. {p.early.risk}
                </small>
              </span>
              <Btn tone="go" onClick={() => dispatch({ type: 'checkFix', subject: 'fish', id: p.early.id })} label={`${p.early.fix.label}${p.early.fix.cost ? ` for ${money(p.early.fix.cost)}` : ''}`}>
                Do it{p.early.fix.cost ? ` · ${money(p.early.fix.cost)}` : ''}
              </Btn>
            </div>
          ))}
        </>
      )}
    </div>
  );
}

/* ---------------- Harvest ---------------- */

function Harvest({ s, dispatch }: { s: GameState; dispatch: Dispatch<Action> }) {
  const f = fishOf(s.fish);
  const step = STEPS[STEPS.length - 1];
  return (
    <div className="lv-today">
      <div className="cl-tiles is-three">
        <div className={`cl-tile${ready(f) ? ' is-good' : ''}`}>
          <p className="cl-tile-label">Plate size</p>
          <p className="cl-tile-value">{f.stocked === null ? '–' : `${f.grams} of ${FISH.harvestG} g`}</p>
          <p className="cl-tile-sub">{f.stocked === null ? 'No fish in the pond' : ready(f) ? 'Ready: net them in the cool morning' : `${feedsLeft(f)} more feeds`}</p>
        </div>
        <div className="cl-tile">
          <p className="cl-tile-label">Netted now</p>
          <p className="cl-tile-value">{kgNow(f)} kg</p>
          <p className="cl-tile-sub">{f.fish} fish</p>
        </div>
        <div className="cl-tile">
          <p className="cl-tile-label">Sold fresh at the gate</p>
          <p className="cl-tile-value">{money(valueNow(f))}</p>
          <p className="cl-tile-sub">{money(FISH.pricePerKg)} a kg</p>
        </div>
      </div>
      <TaskRow s={s} dispatch={dispatch} t={step.tasks[0]} step={step} />
      <p className="set-title lv-sub">Cycles sold</p>
      {f.harvests.length === 0 ? (
        <p className="cl-tip">None yet. A cycle: about {FISH.stock} fingerlings in, a week of farm days of care, and some {Math.round((FISH.stock * 0.95 * FISH.harvestG) / 1000)} kg out.</p>
      ) : (
        [...f.harvests].reverse().map((h, i) => (
          <div key={i} className="lv-job">
            <span className="lv-job-text">
              <b>
                Cycle {f.harvests.length - i} · day {h.day}
              </b>
              <small>
                {h.fish} tilapia, {h.kg} kg
              </small>
            </span>
            <span className="lv-done">+{money(h.coins)}</span>
          </div>
        ))
      )}
    </div>
  );
}
