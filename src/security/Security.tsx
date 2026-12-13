import { useEffect, type Dispatch } from 'react';
import { act, jobWaiting } from '../onsite/model';
import { NavBar } from '../components/Nav';
import { CloseX } from '../components/Success';
import { money } from '../money';
import { dayNumber } from '../rounds/farms';
import { currentDay } from '../trials/model';
import type { Action, GameState, SecurityTab } from '../state';
import { LIFE } from '../livestock/config';
import { LockTag, OpenLine } from '../unlock/Lock';
import { isOpen } from '../unlock/model';
import { ALERT_ABOUT, LOCKUP, MEASURES, TARGETS, type Target } from './config';
import { measurePhoto } from './photos';
import { PhotoPicture } from '../components/PhotoPicture';
import { activeMeasures, alertTonight, bestAgainst, inWatch, exposure, lightCovered, lockCutFor, lockRound, nightlyCost, securityOf, storeTheftShare, theftOpen, upkeepIn, weeklyCost, wornMeasures } from './model';

/* The Security page: keeping the farm safe from thieves (and the hens from predators). Protect (every measure, what
   it cuts and what it costs), Risks (what is out there tonight and its chance, before and after), and Night reports
   (each night's news). Opened from the SECURITY button, the main menu, or a theft's morning report. */

type Props = { s: GameState; dispatch: Dispatch<Action>; tab?: SecurityTab };

const TABS: { id: SecurityTab; label: string; icon: string }[] = [
  { id: 'protect', label: 'Protect', icon: '🛡' },
  { id: 'lockup', label: 'Lock up', icon: '🔒' },
  { id: 'risk', label: 'Risks tonight', icon: '⚠️' },
  { id: 'reports', label: 'Night reports', icon: '🌙' },
];

const pct = (n: number) => `${Math.round(n * 100)}%`;
const SHORT: Record<Target, string> = { crops: 'crops', hens: 'hens', predators: 'predators', cows: 'cows', fish: 'fish', birds: 'birds', tools: 'tools', store: 'store', cash: 'cash', water: 'water', diesel: 'diesel' };

export function SecurityPage({ s, dispatch, tab: startTab }: Props) {
  const tab: SecurityTab = startTab ?? 'protect';
  const setTab = (t: SecurityTab) => dispatch({ type: 'open', modal: { kind: 'security', tab: t } });
  const close = () => dispatch({ type: 'close' });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && dispatch({ type: 'close' });
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dispatch]);
  const sec = securityOf(s.security);
  return (
    <div className="abs settings-page lv-page" style={{ inset: 0 }} role="dialog" aria-modal="true" aria-label="Security">
      <div className="scrim" onClick={close} />
      <div className="fs-panel set-panel" style={{ left: 24, top: 46, width: 826, height: 334 }}>
        <nav className="set-tabs cl-tabs" aria-label="Security sections">
          <p className="set-heading">Security</p>
          {TABS.map(t => (
            <button key={t.id} type="button" className={`set-tab${tab === t.id ? ' is-on' : ''}`} aria-current={tab === t.id ? 'page' : undefined} onClick={() => setTab(t.id)}>
              <i aria-hidden="true">{t.icon}</i>
              {t.label}
            </button>
          ))}
          <p className="set-foot">
            {sec.totals.thefts} theft{sec.totals.thefts === 1 ? '' : 's'} · {money(sec.totals.lost)} lost
            {sec.totals.recovered ? ` · ${money(sec.totals.recovered)} found again` : ''}
            <br />
            {sec.totals.safe} safe night{sec.totals.safe === 1 ? '' : 's'} in a row{sec.totals.bestSafe > sec.totals.safe ? ` · best ${sec.totals.bestSafe}` : ''}
            <br />
            Watch: {money(nightlyCost(s))} a night
            {weeklyCost(s) ? ` · upkeep ${money(weeklyCost(s))} a week` : ''}
            {sec.totals.lockedNights ? (
              <>
                <br />
                Locked up {sec.totals.lockedNights} night{sec.totals.lockedNights === 1 ? '' : 's'}
              </>
            ) : null}
          </p>
        </nav>
        <section className="set-content cl-content" aria-label={TABS.find(t => t.id === tab)!.label}>
          {!theftOpen(s) && (
            <p className="lv-locked" role="note">
              Thieves notice a farm once it has animals and a crop: from <b>day {LIFE.startDay}</b>, every night has its risks. Put protection in place now.
            </p>
          )}
          <WatchAlert s={s} dispatch={dispatch} />
          {tab === 'protect' && <Protect s={s} dispatch={dispatch} />}
          {tab === 'lockup' && <LockUp s={s} dispatch={dispatch} />}
          {tab === 'risk' && <Risks s={s} />}
          {tab === 'reports' && <Reports s={s} />}
        </section>
      </div>
      <NavBar horizontal onBack={close} style={{ right: 62, top: 8 }} />
      <CloseX className="page-x" onClick={close} />
      <p className="set-title-bar">
        <span aria-hidden="true">🛡</span> Security · <b>{TABS.find(t => t.id === tab)!.label}</b>
      </p>
    </div>
  );
}

/** A small picture for each thing a measure protects, on its card's chips. */
const ICON: Record<Target, string> = { crops: '🌽', hens: '🐔', predators: '🦅', cows: '🐄', fish: '🐟', birds: '🐦', tools: '🔧', store: '🌾', cash: '💵', water: '💧', diesel: '⛽' };

/* Protect: one card per measure, three to a row, each with a real photo of what is being bought, what it guards
   (a chip per thing, with how much it cuts the chance of losing it), and its price on the button. */
function Protect({ s, dispatch }: { s: GameState; dispatch: Dispatch<Action> }) {
  const sec = securityOf(s.security);
  const lit = lightCovered(s);
  const worn = wornMeasures(s);
  const shown = MEASURES.filter(m => !m.needs || s.biz);
  return (
    <div className="lv-measures">
      <OpenLine s={s} total={shown.length} what="measures" />
      <div className="sc-grid">
        {shown.map(m => {
          // the farm's lights already do what the solar security light does (src/power): nothing to buy
          const byLights = m.id === 'light' && lit && !sec.owned.includes(m.id);
          const owned = sec.owned.includes(m.id) || byLights;
          const hired = sec.hired.includes(m.id);
          const cuts = (Object.entries(m.cut) as [Target, number][]).sort((a, b) => b[1] - a[1]);
          const finds = m.recover ? (Object.keys(m.recover) as Target[]) : [];
          const at = MEASURES.indexOf(m);
          const gated = !owned && !hired && !isOpen(s, at);
          const photo = measurePhoto(m.id);
          const runDown = sec.owned.includes(m.id) && worn.includes(m.id);
          const kind = m.kind === 'nightly' ? '☾ Paid each night' : m.nightly && m.weekly ? 'Buy once + food and upkeep' : m.weekly ? 'Buy once + upkeep each week' : m.nightly ? 'Buy once + food each night' : 'Pay once, keep it';
          return (
            <div key={m.id} className={`sc-card${owned || hired ? ' is-done' : ''}${gated ? ' is-gated' : ''}`} data-option={m.id}>
              <div className={`sc-photo${photo ? '' : ' is-empty'}`}>
                {photo ? <PhotoPicture photo={photo} alt={`${m.name}: what it looks like on a farm`} credit /> : <span className="sc-icon" aria-hidden="true">🛡</span>}
                <span className={`sc-kind${m.kind === 'nightly' ? ' is-nightly' : ''}`}>{kind}</span>
                {(owned || hired) && <span className={`sc-on${runDown ? ' is-worn' : ''}`}>{runDown ? '⚠ Run down' : `✓ ${hired ? 'On duty' : 'In place'}`}</span>}
              </div>
              <div className="sc-body">
                <p className="sc-name">{m.name}</p>
                <p className="sc-does">{m.does}</p>
                <ul className="sc-cuts" aria-label="What it protects">
                  {cuts.map(([t, k]) => (
                    <li key={t} title={TARGETS[t].label}>
                      <i aria-hidden="true">{ICON[t]}</i>
                      {SHORT[t]} <b>−{pct(k)}</b>
                    </li>
                  ))}
                </ul>
                {m.weekly && !byLights && (
                  <p className="sc-finds sc-upkeep">
                    <i aria-hidden="true">🔧</i> Upkeep {money(m.weekly)} a week: {m.upkeep}
                    {sec.owned.includes(m.id) && !runDown ? ` · next in ${upkeepIn(s, m.id)} night${upkeepIn(s, m.id) === 1 ? '' : 's'}` : ''}
                  </p>
                )}
                {finds.length > 0 && (
                  <p className="sc-finds">
                    <i aria-hidden="true">🔎</i> Helps find stolen {finds.map(t => SHORT[t]).join(', ')}
                  </p>
                )}
              </div>
              <div className="sc-act">
                {gated ? (
                  <LockTag s={s} index={at} />
                ) : m.kind === 'nightly' ? (
                  <button type="button" className={`lv-btn ${hired ? 'is-quiet' : 'is-go'}`} onClick={() => dispatch({ type: 'securityHire', id: m.id, on: !hired })} aria-pressed={hired} aria-label={hired ? `Stop the ${m.name.toLowerCase()}` : `Hire a ${m.name.toLowerCase()} for ${money(m.nightly ?? 0)} a night`}>
                    {hired ? 'Stop' : 'Hire'} · {money(m.nightly ?? 0)}/night
                  </button>
                ) : byLights ? (
                  <span className="lv-done">✓ Your farm lights do this</span>
                ) : runDown ? (
                  <button type="button" className="lv-btn is-go" onClick={() => act(s, dispatch, { type: 'securityUpkeep', id: m.id })} aria-label={`Pay the upkeep of the ${m.name.toLowerCase()}: ${money(m.weekly ?? 0)}`}>
                    Pay upkeep · {money(m.weekly ?? 0)}
                  </button>
                ) : owned ? (
                  <span className="lv-done">✓ In place{m.nightly ? ` · ${money(m.nightly)}/night` : ''}</span>
                ) : (
                  <button type="button" className="lv-btn is-go" onClick={() => act(s, dispatch, { type: 'securityBuy', id: m.id })} aria-label={`${m.name}: ${m.price ? money(m.price) : 'free'}`}>
                    {m.price ? `Buy · ${money(m.price)}` : 'Set up · free'}
                    {m.nightly ? ` + ${money(m.nightly)}/night` : ''}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <LockNote s={s} dispatch={dispatch} />
      <p className="cl-tip cl-note">
        Also: harvest the six farms on time (ripe maize left standing is stolen most), store the classic season’s maize in the co-op warehouse, shut the coop every night, and take
        payments on mobile money.
      </p>
    </div>
  );
}

/* Lock up: the evening round. Each job guards something out on the farm tonight, on top of what is bought, and has to
   be done again each evening. Shutting the coop is the Animals page's own job (it may send the farmer to the coop). */
function LockUp({ s, dispatch }: { s: GameState; dispatch: Dispatch<Action> }) {
  const rows = lockRound(s);
  const left = rows.filter(r => !r.done).length;
  if (!rows.length) return <p className="cl-empty">Nothing out on the farm to lock up yet. Once there are animals, tools, a full tank or a sale’s cash, the evening round shows here.</p>;
  return (
    <div>
      <p className="set-body lv-room" role="status">
        {left ? (
          <>
            <b>Before dark:</b> {rows.length - left} of {rows.length} done. Each job guards tonight only, on top of what you have bought.
          </>
        ) : (
          <b>All locked up for the night ✓</b>
        )}
      </p>
      <ul className="lk-list">
        {rows.map(r => {
          const step = r.id === 'coop' ? null : LOCKUP.find(l => l.id === r.id)!;
          const cuts = step ? (Object.keys(step.cut) as Target[]).map(t => `${SHORT[t]} −${pct(lockCutFor(t, [step.id]))}`).join(' · ') : 'hens and predators: the coop’s own protection';
          const waiting = r.id === 'coop' && jobWaiting(s, 'care:closeCoop');
          return (
            <li key={r.id} className={`lv-job${r.done ? ' is-done' : ''}${r.warned ? ' is-warned' : ''}`} data-lock={r.id}>
              <span className="lk-icon" aria-hidden="true">
                {r.icon}
              </span>
              <span className="lv-job-text">
                <b>{r.label}</b>
                <small>
                  {r.does} Guards {r.guards}. <i>{cuts}</i>
                  {r.warned ? <em className="lk-warned"> The watch warned of this tonight.</em> : null}
                </small>
              </span>
              {r.done ? (
                <span className="lv-done" aria-label={`${r.label}: done tonight`}>
                  ✓ Done
                </span>
              ) : waiting ? (
                <span className="lv-done is-later">On your jobs list</span>
              ) : (
                <button
                  type="button"
                  className="lv-btn is-go"
                  onClick={() => (r.id === 'coop' ? act(s, dispatch, { type: 'animalCare', id: 'closeCoop' }) : dispatch({ type: 'securityLock', id: r.id }))}
                >
                  Do it
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Risks({ s }: { s: GameState }) {
  const day = s.trial ? currentDay(s.trial, dayNumber()) : 0;
  const rows = exposure(s, day);
  const ids = activeMeasures(s);
  const store = s.stage === 6 && s.harvested ? storeTheftShare(s) : 0;
  return (
    <div>
      <table className="lv-table">
        <thead>
          <tr>
            <th>What</th>
            <th>Out there tonight</th>
            <th>Chance</th>
            <th>With your protection</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(r => (
            <tr key={r.target} className={r.at ? '' : 'is-none'}>
              <th scope="row" title={TARGETS[r.target].what}>
                {r.label}
              </th>
              <td>
                {r.target === 'store' && r.at ? `${r.at} · ${pct(store)} of it over its time in store` : (r.at ?? 'Nothing to take')}
                {r.why.length ? <small> · {r.why.join(', ')}</small> : null}
              </td>
              <td>{r.at ? pct(r.base) : '—'}</td>
              <td className={r.at && r.chance > 0.05 ? 'is-bad' : ''}>
                {r.at ? (
                  <>
                    <b>{pct(r.chance)}</b>
                    {r.cut > 0 ? <small> (−{pct(r.cut)})</small> : null}
                    {r.chance > 0.02 && <small className="lv-tip"> {bestAgainst(s, r.target)}</small>}
                  </>
                ) : (
                  '—'
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="set-body lv-room">{ids.length ? `In place: ${ids.length} measure${ids.length === 1 ? '' : 's'}.` : 'Nothing in place yet: see Protect.'} A night’s chance is for that one night; over a cycle they add up.</p>
    </div>
  );
}

function Reports({ s }: { s: GameState }) {
  const sec = securityOf(s.security);
  if (!sec.reports.length) return <p className="cl-empty">No nights yet. Each morning’s news shows here: thefts, predators, and what happened to the animals.</p>;
  return (
    <ul className="cl-log">
      {sec.reports.map((r, k) => (
        <li key={k}>
          <span className="cl-where">Night to day {r.day}</span>
          <span className="cl-log-text">
            {r.events.length === 0 ? <b>A quiet night{r.paid ? ` · watch paid ${money(r.paid)}` : ''}</b> : null}
            {r.events.map((e, i) => (
              <small key={i} className={`lv-ev is-${e.kind}`}>
                {e.text}
                {e.value ? ` (${money(e.value)})` : ''}
                {e.tip ? <i> {e.tip}</i> : null}
              </small>
            ))}
            {r.events.length > 0 && r.paid ? <small>Watch paid {money(r.paid)}</small> : null}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** On Protect: how tonight's lock-up stands, with a way to it. */
function LockNote({ s, dispatch }: { s: GameState; dispatch: Dispatch<Action> }) {
  const rows = lockRound(s);
  if (!rows.length || !theftOpen(s)) return null;
  const left = rows.filter(r => !r.done).length;
  return (
    <p className="cl-tip lk-note">
      <span aria-hidden="true">🔒</span> {left ? `Tonight’s lock-up: ${rows.length - left} of ${rows.length} done.` : 'Locked up for tonight.'}{' '}
      {left ? (
        <button type="button" className="lv-btn is-go" onClick={() => dispatch({ type: 'open', modal: { kind: 'security', tab: 'lockup' } })}>
          Lock up
        </button>
      ) : null}
    </p>
  );
}

/** The community watch's warning for tonight, on every tab: what a gang is after, and what the farm has against it. A
    member hears it from the group and the watch patrols that night; anyone else hears it as talk in the village. */
function WatchAlert({ s, dispatch }: { s: GameState; dispatch: Dispatch<Action> }) {
  const alert = alertTonight(s);
  if (!alert) return null;
  const about = ALERT_ABOUT[alert]!;
  const member = inWatch(s);
  const row = exposure(s, s.trial ? currentDay(s.trial, dayNumber()) : 0).find(x => x.target === alert)!;
  return (
    <p className="cl-tip wa-note" role="note" data-alert={alert}>
      <span aria-hidden="true">📣</span>{' '}
      {member ? (
        <>
          <b>The community watch warns: {about.who} are about tonight.</b> {about.heard} The watch walks the farms together tonight.
        </>
      ) : (
        <>
          <b>Talk in the village: {about.who} are about tonight.</b> {about.heard} Members of the community watch hear it first and patrol together.
        </>
      )}{' '}
      {row.at ? <span>Your {TARGETS[alert].label.toLowerCase()}: {pct(row.chance)} tonight.</span> : <span>You have nothing of that kind out tonight.</span>}
      {!member && isOpen(s, MEASURES.findIndex(m => m.id === 'watch')) ? (
        <>
          {' '}
          <button type="button" className="lv-btn" onClick={() => dispatch({ type: 'open', modal: { kind: 'security', tab: 'protect' } })}>
            See the watch
          </button>
        </>
      ) : null}
    </p>
  );
}
