import { useState, type Dispatch } from 'react';
import { Page, Tile } from '../components/Page';
import { Info } from '../learn/Info';
import { money, fromUsd } from '../money';
import { lifeOf } from '../livestock/model';
import { FACTORS } from '../climate/model';
import { areasOf, payRate } from '../climate/land';
import type { Action, GameState } from '../state';
import { HoleArt, PlantArt, SaplingArt } from './art';
import { CREDIT_TYPES } from '../credits/ledger';
import { place } from '../region/model';
import {
  FOREST_FULL,
  KINDS,
  PLANTING,
  PLANTS,
  REAL_PRICE_USD,
  saplingsHere,
  SOURCES,
  canPlant,
  forestOf,
  forestRate,
  grownRate,
  plantedCount,
  plantedRate,
  plantingGrown,
  plantingRate,
  saplingOf,
  grownOf,
  grownOn,
  plantOf,
  quoteSale,
  realTonnes,
  standRate,
  standStatus,
  type ForestTab,
  type Plant,
  type PlantId,
  type SaleQuote,
  type Sapling,
  type SaplingId,
} from './model';

/* The mini forest: its native trees, bushes and grasses, a card for each (what it is, what it gives, what it does for
   the climate, where the figure comes from), and its harvests. Before anything is sold the player sees the money it
   brings against what it costs the climate: the CO₂ back in the air, the credits cancelled, the carbon it will not
   store while it grows back, and what else the land loses. Opened at the forest's sign on the farm, or the menu. */

const kg = (n: number) => `${n >= 100 ? Math.round(n).toLocaleString('en') : Math.round(n * 10) / 10} kg`;

export function ForestPage({ s, dispatch, tab = 'tree', plant, tree }: { s: GameState; dispatch: Dispatch<Action>; tab?: ForestTab; plant?: PlantId; tree?: SaplingId }) {
  const day = lifeOf(s.life).day;
  const f = forestOf(s.forest);
  const open = (t: ForestTab, p?: PlantId) => dispatch({ type: 'open', modal: { kind: 'forest', tab: t, plant: p } });
  const now = forestRate(f, day);
  const ready = PLANTS.filter(p => p.kind === tab && standStatus(f.stands[p.id], day) === 'ready').length;
  const canToday = saplingsHere().some(t => canPlant(f, t.id, day).ok);
  return (
    <Page
      title="Mini forest"
      icon="🌳"
      tabs={[
        ...KINDS.map(k => ({ id: k.id as ForestTab, label: k.label, icon: k.icon, badge: PLANTS.filter(p => p.kind === k.id && standStatus(f.stands[p.id], day) === 'ready').length || undefined })),
        { id: 'plant' as ForestTab, label: 'Plant a tree', icon: '🌱', badge: canToday ? 1 : undefined },
      ]}
      tab={tab}
      onTab={t => open(t)}
      dispatch={dispatch}
      className="fo-page"
      foot={
        <>
          Lower half grown · top half: {plantedCount(f)} of {PLANTING.holes} trees planted
          <br />
          Storing {kg(now)} CO₂ a day
        </>
      }
    >
      {tab === 'plant' ? (
        tree ? (
          <SaplingCard s={s} dispatch={dispatch} t={saplingOf(tree)} onBack={() => open('plant')} />
        ) : (
          <PlantingGround s={s} dispatch={dispatch} />
        )
      ) : plant && plantOf(plant).kind === tab ? (
        <PlantCard s={s} dispatch={dispatch} p={plantOf(plant)} onBack={() => open(tab)} />
      ) : (
        <>
          <div className="pg-tiles">
            <Tile label="Stores a day" value={kg(now)} sub={now < FOREST_FULL - 0.05 ? `${kg(FOREST_FULL)} when every stand is grown` : 'every stand fully grown'} tone={now < FOREST_FULL - 0.05 ? undefined : 'good'} />
            <Tile label="Credits a day" value={(now / FACTORS.credit.value).toFixed(1)} sub={`1 credit = ${FACTORS.credit.value} kg CO₂ kept out of the air`} />
            <Tile label="Earned here" value={money(PLANTS.reduce((n, p) => n + f.stands[p.id].earned, 0))} sub="from harvests and sales" />
            <Tile label="Ready to harvest" value={`${ready}`} sub={`${KINDS.find(k => k.id === tab)?.label.toLowerCase()} on this page`} tone={ready ? 'good' : undefined} />
          </div>
          <p className="pg-lead">
            {tab === 'tree'
              ? 'Trees hold the most carbon, in their trunks, branches and roots. Take their nuts, fruit and pods and they keep growing; fell them and that carbon goes back into the air.'
              : tab === 'bush'
                ? 'Bushes feed the soil, the bees and the animals. Most give berries or leaves again and again.'
                : 'Grasses keep their carbon in the soil, through their roots. Cut them and they grow back; their roots never leave.'}{' '}
            Tap a plant to learn what it does for the climate. These stand in the grown lower half of the forest; the top half is for planting a new tree every day.
          </p>
          <div className="pg-grid fo-grid">
            {PLANTS.filter(p => p.kind === tab).map(p => {
              const st = f.stands[p.id];
              const status = standStatus(st, day);
              return (
                <button key={p.id} type="button" className={`pg-card fo-card${status === 'ready' ? ' is-due' : ''}`} onClick={() => open(tab, p.id)} aria-label={`${p.name}: ${statusWords(p, st, day)}`}>
                  <PlantArt id={p.id} size={132} young={grownOf(st, day)} />
                  <div className="pg-card-head">
                    <b>{p.name}</b>
                    <small>{p.acres} acre{p.acres === 1 ? '' : 's'}</small>
                  </div>
                  <p className="fo-latin">{p.latin}</p>
                  <p className="fo-rate">Stores {kg(standRate(st, day))} CO₂ a day</p>
                  <p className={`pg-status${status === 'ready' ? '' : ' is-wait'}`}>{statusWords(p, st, day)}</p>
                </button>
              );
            })}
          </div>
        </>
      )}
    </Page>
  );
}

function statusWords(p: Plant, st: ReturnType<typeof forestOf>['stands'][PlantId], day: number) {
  const status = standStatus(st, day);
  if (status === 'growing') return `Growing from seedlings · grown on day ${grownOn(st)}`;
  if (status === 'regrowing') return `${p.crop.verb} again on day ${st.cropAt}`;
  return `Ready: ${p.crop.verb.toLowerCase()}`;
}

function PlantCard({ s, dispatch, p, onBack }: { s: GameState; dispatch: Dispatch<Action>; p: Plant; onBack: () => void }) {
  const day = lifeOf(s.life).day;
  const st = forestOf(s.forest).stands[p.id];
  const [ask, setAsk] = useState<'crop' | 'fell' | null>(null);
  const rate = payRate(s.climate.level);
  const crop = quoteSale(s.forest, p.id, 'crop', day, FACTORS.credit.value, rate);
  const fell = quoteSale(s.forest, p.id, 'fell', day, FACTORS.credit.value, rate);
  const src = SOURCES[p.source];
  const status = standStatus(st, day);
  return (
    <div className="fo-plant">
      <div className="fo-plant-top">
        <PlantArt id={p.id} size={150} young={grownOf(st, day)} label={`${p.name}, drawn`} />
        <div className="fo-plant-head">
          <button type="button" className="fo-back" onClick={onBack}>
            ‹ All {KINDS.find(k => k.id === p.kind)!.label.toLowerCase()}
          </button>
          <h3 className="fo-name">
            {p.name} <Info term={p.term} size={14} />
          </h3>
          <p className="fo-latin">
            {p.latin} · {p.local}
          </p>
          <p className="pg-lead">{p.what}</p>
        </div>
      </div>

      <p className="pg-h">What it does for the climate</p>
      <div className="pg-tiles">
        <Tile label="Stores an acre a day" value={kg(p.kgDay)} sub={`${Math.round((p.kgDay * 365) / 100) / 10} t CO₂ an acre a year`} tone="good" />
        <Tile label="This stand, today" value={kg(standRate(st, day))} sub={`${p.acres} acre${p.acres === 1 ? '' : 's'} · ${(standRate(st, day) / FACTORS.credit.value).toFixed(1)} credits a day`} tone="good" />
        <Tile label="Credited so far" value={kg(st.credited)} sub={`${(st.credited / FACTORS.credit.value).toFixed(1)} credits paid to you`} />
        <Tile label="In real life" value={p.fell ? `${realTonnes(p)} t` : p.real.split(';')[0]} sub={p.fell ? `CO₂ an acre holds at ${p.years} years` : 'how long it takes'} />
      </div>
      <ul className="fo-good" aria-label={`What ${p.name.toLowerCase()} gives the farm`}>
        {p.good.map(g => (
          <li key={g}>{g}</li>
        ))}
      </ul>
      <p className="fo-source">
        {p.estimate ? 'Estimate. ' : ''}
        {p.how}. Source:{' '}
        <a href={src.url} target="_blank" rel="noreferrer">
          {src.name}
        </a>
        . {p.real}.
      </p>

      <p className="pg-h">Harvest or sell</p>
      <div className="pg-row">
        <i aria-hidden="true">🧺</i>
        <span className="pg-row-text">
          <b>
            {p.crop.verb}: {p.crop.what}
          </b>
          <small>{crop.ok ? p.crop.note : crop.why}</small>
        </span>
        <button type="button" className="gold-btn fo-btn" disabled={!crop.ok} onClick={() => setAsk('crop')}>
          {p.crop.verb} · +{money(crop.coins)}
        </button>
      </div>
      <div className="pg-row">
        <i aria-hidden="true">🪓</i>
        <span className="pg-row-text">
          <b>{p.fell ? `${p.fell.verb}: ${p.fell.what}` : 'Not felled'}</b>
          <small>{p.fell ? (fell.ok ? `Once, for ${money(fell.coins)}: then it grows again from seedlings for ${p.grow} days.` : fell.why) : p.noFell}</small>
        </span>
        {p.fell && (
          <button type="button" className="gold-btn fo-btn" disabled={!fell.ok} onClick={() => setAsk('fell')}>
            {p.fell.verb} · +{money(fell.coins)}
          </button>
        )}
      </div>
      {status === 'growing' && <p className="pg-lead">Growing back from seedlings: it stores {kg(standRate(st, day))} CO₂ a day now, {kg(p.kgDay * p.acres)} once grown on day {grownOn(st)}.</p>}

      {ask && <BeforeSale s={s} p={p} q={ask === 'crop' ? crop : fell} onClose={() => setAsk(null)} dispatch={dispatch} />}
    </div>
  );
}

/** Before a sale: the money against the climate. */
function BeforeSale({ s, p, q, onClose, dispatch }: { s: GameState; p: Plant; q: SaleQuote; onClose: () => void; dispatch: Dispatch<Action> }) {
  const fell = q.kind === 'fell';
  // the farm's daily credits now, and after: how long the next climate payments wait while the credits are earned back
  const daily = Math.max(0.01, areasOf(s).reduce((n, a) => n + a.credits, 0) - (q.before - q.after) / FACTORS.credit.value);
  const cancelled = Math.min(s.climate.credits, q.credits);
  const wait = Math.ceil(cancelled / daily);
  const real = realTonnes(p);
  const go = () => {
    dispatch({ type: 'forestSell', id: p.id, kind: q.kind });
    onClose();
  };
  const keep = () => {
    if (fell) dispatch({ type: 'forestKeep', id: p.id });
    onClose();
  };
  return (
    <div className="fo-ask" role="dialog" aria-modal="true" aria-label={`Before you sell: ${p.name}`}>
      <div className="fo-ask-card ui-sheet">
        <p className="ui-title lima-sign">Before you sell: {fell ? `${p.fell!.verb.toLowerCase()}` : p.crop.verb.toLowerCase()}</p>
        <p className="ui-lead">
          {fell
            ? `The ${p.name.toLowerCase()} stand holds about ${kg(q.held)} of CO₂. Here is what selling it does to your money, the climate and your credits.`
            : `${p.crop.what[0].toUpperCase()}${p.crop.what.slice(1)}: here is what taking them does to your money, the climate and your credits.`}
        </p>
        <div className="fo-weigh">
          <div className="fo-side is-money">
            <p className="fo-side-h">Money</p>
            <p className="fo-big pg-in">+{money(q.coins)}</p>
            <p className="fo-small">now, for {fell ? p.fell!.what : p.crop.what}</p>
            {fell && cancelled > 0 && <p className="fo-small pg-out">Credits worth {money(cancelled * payRate(s.climate.level))} cancelled</p>}
          </div>
          <div className="fo-side is-climate">
            <p className="fo-side-h">Climate and land</p>
            <ul className="fo-list">
              <li className={q.co2 ? 'pg-out' : 'pg-in'}>{q.co2 ? `${kg(q.co2)} CO₂ back into the air${p.fell?.keeps ? ` (${Math.round(p.fell.keeps * 100)}% stays locked in ${p.fell.keptIn ?? 'the wood'})` : ''}` : 'No stored carbon goes back into the air'}</li>
              <li className={cancelled ? 'pg-out' : 'pg-in'}>{cancelled ? `${cancelled.toFixed(1)} credits cancelled` : 'No credits lost'}</li>
              {q.after < q.before - 0.01 ? (
                <li className="pg-out">
                  Stores {kg(q.after)} a day instead of {kg(q.before)} for {q.days} day{q.days === 1 ? '' : 's'}: {kg(q.missed)} CO₂ it will not take out of the air
                </li>
              ) : (
                <li className="pg-in">Keeps storing {kg(q.before)} CO₂ a day</li>
              )}
              {q.losses.map(l => (
                <li key={l} className="pg-out">
                  {l}
                </li>
              ))}
              {fell && wait > 0 && <li className="pg-out">Your climate payments wait about {wait} day{wait === 1 ? '' : 's'} while the farm earns those credits back</li>}
            </ul>
          </div>
        </div>
        <p className="fo-why">
          {fell ? (
            <>
              In real life an acre like this holds about <b>{real} t of CO₂</b> after {p.years} years: {money(fromUsd(real * REAL_PRICE_USD))} of carbon credits at ${REAL_PRICE_USD} a tonne. When trees that earned credits are cut, a carbon project cancels those credits (a reversal) <Info term="reversal" size={12} />. Trees cut faster than they regrow are a big cause of climate change.
            </>
          ) : (
            <>The carbon in a crop goes back into the air within weeks, when it is eaten or burned, but it was never counted as credits: the plant and its roots keep what they store. Harvesting like this is how a forest pays and stays a forest.</>
          )}
        </p>
        <div className="fo-ask-btns">
          <button type="button" className="fo-keep" onClick={keep}>
            {fell ? 'Keep it standing' : 'Not now'}
          </button>
          <button type="button" className="gold-btn" onClick={go}>
            {fell ? `Sell for ${money(q.coins)}` : `${p.crop.verb} · +${money(q.coins)}`}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- the planting ground: one tree a day in the top half ---------------- */

const credits = (kgDay: number) => (kgDay / FACTORS.credit.value).toFixed(2);

/** The top half of the forest: its holes, and the native trees to plant in them. */
function PlantingGround({ s, dispatch }: { s: GameState; dispatch: Dispatch<Action> }) {
  const day = lifeOf(s.life).day;
  const f = forestOf(s.forest);
  const n = plantedCount(f);
  const rate = plantedRate(f, day);
  const water = f.holes.reduce((w, h) => w + (h ? saplingOf(h.id).water : 0), 0);
  const any = saplingsHere().find(t => canPlant(f, t.id, day).ok);
  const why = any ? null : canPlant(f, saplingsHere().find(t => !f.holes.some(h => h?.id === t.id))?.id ?? saplingsHere()[0].id, day);
  const look = (id: SaplingId) => dispatch({ type: 'open', modal: { kind: 'forest', tab: 'plant', tree: id } });
  return (
    <>
      <div className="pg-tiles">
        <Tile label="Trees planted" value={`${n} of ${PLANTING.holes}`} sub={n === PLANTING.holes ? 'every hole planted' : `${PLANTING.holes - n} holes waiting`} tone={n === PLANTING.holes ? 'good' : undefined} />
        <Tile label="Next tree" value={any ? 'Today' : n === PLANTING.holes ? 'Done' : `Day ${day + 1}`} sub={any ? 'pick one below' : why && !why.ok ? why.why : ''} tone={any ? 'good' : undefined} />
        <Tile label="Planted trees store" value={`${kg(rate)} a day`} sub={`${credits(rate)} CO₂ credits a day, more as they grow`} tone={rate ? 'good' : undefined} />
        <Tile label="Water credits" value={`${water}`} sub={`from planting · ${money(water * CREDIT_TYPES.water.rate)} paid`} />
      </div>
      <p className="pg-lead">
        The forest is cut in half: the lower half is grown, and the top half has {PLANTING.holes} holes dug for new trees. Plant one tree a day, a different native tree in each hole. Every tree you plant stores more carbon each day as it grows (more CO₂ credits), pays water credits at once because its roots help the rain soak in, and earns {PLANTING.points} points. Planted trees are for conservation: they are never cut. The trees on offer are native to {place().regionName}, where you farm.
      </p>
      <p className="pg-h">The planting holes</p>
      <div className="fo-holes" aria-label="The planting holes">
        {f.holes.map((h, i) =>
          h ? (
            <button key={i} type="button" className="fo-hole is-planted" onClick={() => look(h.id)} aria-label={`Hole ${i + 1}: ${saplingOf(h.id).name}, ${Math.round(plantingGrown(h, day) * 100)}% grown`}>
              <SaplingArt id={h.id} size={64} young={plantingGrown(h, day)} />
              <b>{saplingOf(h.id).name}</b>
              <small>{Math.round(plantingGrown(h, day) * 100)}% grown</small>
            </button>
          ) : any && i === f.holes.findIndex(x => !x) ? (
            <button key={i} type="button" className="fo-hole is-next" onClick={() => look(any.id)} aria-label={`Hole ${i + 1}: plant a tree here today`}>
              <HoleArt size={64} />
              <b>＋ Plant here</b>
              <small>today</small>
            </button>
          ) : (
            <div key={i} className="fo-hole" aria-label={`Hole ${i + 1}: empty`}>
              <HoleArt size={64} />
              <b>Hole {i + 1}</b>
              <small>Empty</small>
            </div>
          ),
        )}
      </div>
      <p className="pg-h">Trees to plant</p>
      <p className="pg-lead">Tap a tree to learn how to grow it, then plant it.</p>
      <div className="pg-grid fo-grid">
        {saplingsHere().map(t => {
          const at = f.holes.findIndex(h => h?.id === t.id);
          const h = at >= 0 ? f.holes[at]! : null;
          const ok = canPlant(f, t.id, day).ok;
          return (
            <button key={t.id} type="button" className={`pg-card fo-card${ok ? ' is-due' : ''}`} onClick={() => look(t.id)} aria-label={`${t.name}: ${h ? 'planted' : 'not planted yet'}`}>
              <SaplingArt id={t.id} size={132} young={h ? plantingGrown(h, day) : 1} />
              <div className="pg-card-head">
                <b>{t.name}</b>
                {t.conserve && <small className="fo-rare">Rare</small>}
              </div>
              <p className="fo-latin">{t.latin}</p>
              <p className="fo-rate">{h ? `Stores ${kg(plantingRate(h, day))} CO₂ a day` : `+${t.water} water credits · ${kg(grownRate(t.id))} CO₂ a day grown`}</p>
              <p className={`pg-status${ok ? '' : ' is-wait'}`}>{h ? `Planted in hole ${at + 1} on day ${h.day}` : ok ? 'Ready to plant today' : 'Not planted yet'}</p>
            </button>
          );
        })}
      </div>
    </>
  );
}

/** A tree to plant: what it is, how to grow it, and what planting it gives. */
function SaplingCard({ s, dispatch, t, onBack }: { s: GameState; dispatch: Dispatch<Action>; t: Sapling; onBack: () => void }) {
  const day = lifeOf(s.life).day;
  const f = forestOf(s.forest);
  const at = f.holes.findIndex(h => h?.id === t.id);
  const h = at >= 0 ? f.holes[at]! : null;
  const r = canPlant(f, t.id, day);
  const src = SOURCES[t.source];
  const grown = grownRate(t.id);
  return (
    <div className="fo-plant">
      <div className="fo-plant-top">
        <SaplingArt id={t.id} size={150} young={h ? plantingGrown(h, day) : 1} label={`${t.name}, drawn`} />
        <div className="fo-plant-head">
          <button type="button" className="fo-back" onClick={onBack}>
            ‹ All trees to plant
          </button>
          <h3 className="fo-name">{t.name}</h3>
          <p className="fo-latin">
            {t.latin} · {t.local}
          </p>
          <p className="pg-lead">{t.what}</p>
        </div>
      </div>

      <p className="pg-h">How to grow it</p>
      <ol className="fo-steps" aria-label={`How to grow ${t.name}`}>
        {t.grow.map(g => (
          <li key={g}>{g}</li>
        ))}
      </ol>
      <p className="fo-tip">
        <b>Remember:</b> {t.tip}
      </p>
      {t.conserve && (
        <p className="fo-tip is-rare">
          <b>Why it needs planting:</b> {t.conserve}.
        </p>
      )}
      <ul className="fo-good" aria-label={`What ${t.name.toLowerCase()} gives the farm`}>
        {t.gives.map(g => (
          <li key={g}>{g}</li>
        ))}
      </ul>

      <p className="pg-h">What planting it gives</p>
      <div className="pg-tiles">
        <Tile label="Water credits now" value={`+${t.water}`} sub={`${money(t.water * CREDIT_TYPES.water.rate)}: rain its roots help soak in`} tone="good" />
        <Tile label="CO₂ credits a day" value={h ? credits(plantingRate(h, day)) : `+${credits(grown * PLANTING.seedling)}`} sub={`up to ${credits(grown)} a day grown (${kg(grown)} CO₂)`} tone="good" />
        <Tile label="Points" value={`+${PLANTING.points}`} sub="for every tree planted" />
        <Tile label="Grown in" value={`${t.days} days`} sub={h ? `${Math.round(plantingGrown(h, day) * 100)}% grown now` : 'farm days from planting'} />
      </div>
      <p className="fo-source">
        {t.how}, on {PLANTING.acres} acre round each tree. Source:{' '}
        <a href={src.url} target="_blank" rel="noreferrer">
          {src.name}
        </a>
        . How to grow it:{' '}
        <a href={SOURCES.treeDb.url} target="_blank" rel="noreferrer">
          {SOURCES.treeDb.name}
        </a>
        . Water credits are an estimate.
      </p>

      <div className="pg-row">
        <i aria-hidden="true">🌱</i>
        <span className="pg-row-text">
          <b>{h ? `Planted in hole ${at + 1} on day ${h.day}` : r.ok ? `Plant it in hole ${r.hole + 1}` : 'Plant it'}</b>
          <small>{h ? `It stores ${kg(plantingRate(h, day))} CO₂ a day now, ${kg(grown)} once grown on day ${h.day + t.days}.` : r.ok ? `One tree a day: +${t.water} water credits and +${PLANTING.points} points now, and more CO₂ credits every day as it grows.` : r.why}</small>
        </span>
        {!h && (
          <button type="button" className="gold-btn fo-btn" disabled={!r.ok} onClick={() => dispatch({ type: 'forestPlant', id: t.id })}>
            Plant {t.name}
          </button>
        )}
      </div>
    </div>
  );
}
