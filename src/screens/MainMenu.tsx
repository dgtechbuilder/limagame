import { useEffect, useRef, useState, type Dispatch, type PointerEvent as RPointerEvent, type ReactNode } from 'react';
import { ModalShell } from '../components/Modal';
import { GoldButton } from '../components/ui';
import { fmt } from '../components/ui';
import type { Action, GameState } from '../state';
import { isBuilt, type AreaId } from '../build/areas';
import { money } from '../money';
import { achOfSave, streakNow, unclaimed } from '../achievements/model';
import { achClock } from '../achievements/track';
import { currentLevel } from '../progress/model';
import { liveEvents } from '../events/live';
import { tf, tr } from '../i18n/lang';

/* The main menu: one place to reach every part of the game from any screen. It opens on top of whatever the player
   is doing, so Back (or the close button) returns to it. */

type Item = { label: string; note: string; run: () => void };

/** The items that need an area of the farm to stand (src/build). */
const NEEDS: Partial<Record<string, AreaId>> = { Power: 'power', 'Market stall': 'market', Restaurant: 'restaurant', Greenhouse: 'greenhouse', 'Mini forest': 'forest', Storehouse: 'storehouse', 'Fish pond': 'fishpond' };

export function MainMenu({ s, dispatch }: { s: GameState; dispatch: Dispatch<Action> }) {
  const intro = s.fs.phase !== 'done';
  const open = (modal: GameState['modal']) => modal && dispatch({ type: 'open', modal });
  const today = achClock.today();
  const ach = achOfSave(s.ach);
  const waiting = unclaimed(ach, today);
  const streak = streakNow(ach, today);
  const { level } = currentLevel(ach);
  const live = intro ? 0 : liveEvents(s, today).filter(e => e.status === 'now').length;
  const items: Item[] = intro
    ? [
        { label: 'Back to the game', note: 'Carry on where you were', run: () => dispatch({ type: 'close' }) },
        { label: 'How the farm works', note: 'A quick guide', run: () => open({ kind: 'welcome' }) },
        { label: 'Farm words', note: 'What fertilizer, pesticides and herbicides are', run: () => open({ kind: 'glossary', tab: 'basics' }) },
        { label: 'Farm atlas', note: 'Seeds, tools, machines and animals in 3D', run: () => open({ kind: 'atlas', shelf: 'seeds' }) },
        { label: 'Donate', note: 'Give to the World Food Programme and others', run: () => open({ kind: 'events', tab: 'donate' }) },
        { label: 'Settings', note: 'Full screen, reset', run: () => open({ kind: 'settings' }) },
      ]
    : [
        { label: 'My farm', note: 'Back to the farm', run: () => dispatch({ type: 'home' }) },
        { label: live ? tf('Special events ({n})', { n: live }) : 'Special events', note: 'Today’s events, special days, regions', run: () => open({ kind: 'events', tab: 'now' }) },
        { label: 'Mission', note: 'Plan, progress, results', run: () => dispatch({ type: 'trials', open: true }) },
        { label: 'Tracking', note: 'Sustainability score, climate, water, power, profit', run: () => open({ kind: 'tracking', tab: 'overview' }) },
        { label: 'Field rounds', note: 'Check every bed', run: () => dispatch({ type: 'rounds', open: true }) },
        { label: 'Tractor', note: 'Pick a type and tool, work a plot', run: () => dispatch({ type: 'ride' }) },
        { label: 'Tractor game', note: 'Plough the mini farm in 30 seconds', run: () => open({ kind: 'tractorGame' }) },
        { label: 'Tractor business', note: 'Serve farms, plan routes, partners', run: () => dispatch({ type: 'biz', open: true }) },
        { label: 'Wallet', note: 'Every payment in and out', run: () => open({ kind: 'wallet', tab: 'history' }) },
        { label: 'Money', note: 'Savings, investments, profit', run: () => open({ kind: 'finance', tab: 'overview' }) },
        { label: 'Power', note: 'Solar, battery, lights, generator', run: () => open({ kind: 'power', tab: 'build' }) },
        { label: 'Market stall', note: 'Sell 25 kg of your store a day', run: () => open({ kind: 'market' }) },
        { label: 'Restaurant', note: 'Cook your harvest into meals', run: () => open({ kind: 'market', tab: 'restaurant' }) },
        { label: 'Nutrition', note: 'What maize, beans and sukuma give', run: () => open({ kind: 'market', tab: 'nutrition' }) },
        { label: 'Greenhouse', note: 'Four beds: tomatoes, capsicum, strawberries…', run: () => open({ kind: 'greenhouse', bed: 0 }) },
        { label: 'Mini forest', note: 'Native trees, bushes, grass and their climate impact', run: () => open({ kind: 'forest', tab: 'tree' }) },
        { label: 'Storehouse', note: 'Store your harvest, make sauce, jam, flour', run: () => open({ kind: 'storehouse', tab: 'store' }) },
        { label: 'Animals', note: 'Cows, hens, the coop and the cow shed', run: () => open({ kind: 'animals' }) },
        { label: 'Fish pond', note: 'Tilapia, and fish farming step by step', run: () => open({ kind: 'fish' }) },
        { label: 'Farm checks', note: 'Examine the cow, chicken, plant, tractor, farm, water, power and fish', run: () => open({ kind: 'checks' }) },
        { label: 'Security', note: 'Keep thieves off the farm', run: () => open({ kind: 'security' }) },
        { label: 'Shop', note: 'Seeds, fertilizer, tools', run: () => open({ kind: 'shop', tab: 'food' }) },
        {
          label: waiting ? tf('My Progress ({n})', { n: waiting }) : 'My Progress',
          note: `${level ? `${tf('Level {n}', { n: level.n })} · ${tr(level.name)}` : tr('Certification levels')}${streak ? ` · ${tf('{n}-day streak', { n: streak })}` : tr(', badges, credits')}`,
          run: () => open({ kind: 'achievements' }),
        },
        { label: 'Climate', note: 'Emissions, water, soil, credits', run: () => open({ kind: 'climate' }) },
        { label: 'Rewards', note: 'Points for real discounts', run: () => open({ kind: 'rewards' }) },
        { label: 'Donate', note: 'Give to the World Food Programme and others', run: () => open({ kind: 'events', tab: 'donate' }) },
        { label: 'Partners & offers', note: 'Offers, and ways to partner with TemoLima', run: () => open({ kind: 'partners', tab: 'offers' }) },
        { label: 'Farm words', note: 'Farm basics, and every fertilizer, spray and tool', run: () => open({ kind: 'glossary', tab: 'basics' }) },
        { label: 'Farm atlas', note: 'Seeds, tools, machines and animals in 3D, with quizzes', run: () => open({ kind: 'atlas', shelf: 'seeds' }) },
        { label: 'Training', note: (s.trainings ?? []).length ? tf('{n} booked · book a course', { n: (s.trainings ?? []).length }) : 'Book a farmer course', run: () => open({ kind: 'training' }) },
        { label: 'Loan calculator', note: 'What a farm loan costs', run: () => open({ kind: 'loan', view: 'calc' }) },
        { label: 'Farming steps', note: 'The classic maize season', run: () => open({ kind: 'steps', step: 'landprep' }) },
        { label: 'Settings', note: 'Farm view, full screen', run: () => open({ kind: 'settings' }) },
      ];
  const note = (it: Item) => {
    const area = NEEDS[it.label];
    return area && !isBuilt(s, area) ? 'Not built yet: build it on the farm' : it.note;
  };
  return (
    <ModalShell frame="shop" x={178} y={28} title={tr('Main menu')} onClose={() => dispatch({ type: 'close' })} isMenu>
      <div className="panel" style={{ left: 213, top: 78, width: 446, height: 254, padding: '12px 18px' }}>
        <p className="section-title">
          {s.farmer?.name ?? tr('Farmer')} · {tf('Level {n}', { n: s.level })} <span style={{ fontWeight: 400, opacity: 0.75 }}>· {money(s.coins)} · {tf('{n} points', { n: fmt(s.points) })}</span>
        </p>
        <MenuScroll>
          {items.map(it => (
            <div key={it.label} className="menu-item">
              <GoldButton font={11} height={30} style={{ width: '100%' }} onClick={it.run}>
                {tr(it.label)}
              </GoldButton>
              <small>{tr(note(it))}</small>
            </div>
          ))}
        </MenuScroll>
      </div>
    </ModalShell>
  );
}

/** The menu's items in a scrolling box, with a scroll wheel beside it: up and down buttons and a thumb to drag, as
    phones hide their own scroll bars. The mouse wheel, a swipe and the keyboard scroll it too. */
function MenuScroll({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ top: 0, view: 1 });
  const measure = () => {
    const el = box.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    setPos({ top: max > 0 ? el.scrollTop / max : 0, view: el.scrollHeight ? Math.min(1, el.clientHeight / el.scrollHeight) : 1 });
  };
  useEffect(measure, []);
  const by = (dy: number) => box.current?.scrollBy({ top: dy, behavior: 'smooth' });
  // drag the thumb: the box follows
  const drag = (e: RPointerEvent<HTMLSpanElement>) => {
    const el = box.current;
    const track = e.currentTarget.parentElement;
    if (!el || !track) return;
    e.preventDefault();
    const y0 = e.clientY;
    const s0 = el.scrollTop;
    const scale = (el.scrollHeight - el.clientHeight) / (track.clientHeight * (1 - pos.view) || 1);
    const move = (ev: PointerEvent) => (el.scrollTop = s0 + (ev.clientY - y0) * scale);
    const up = () => (window.removeEventListener('pointermove', move), window.removeEventListener('pointerup', up));
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };
  const scrolls = pos.view < 1;
  return (
    <div className="menu-scroll">
      <div ref={box} className="menu-grid" tabIndex={0} role="group" aria-label={tr('Menu items')} onScroll={measure}>
        {children}
      </div>
      {scrolls && (
        <div className="menu-wheel" aria-label={tr('Scroll the menu')}>
          <button type="button" aria-label={tr('Scroll up')} disabled={pos.top <= 0.001} onClick={() => by(-90)}>
            ▲
          </button>
          <span className="menu-track">
            <span className="menu-thumb" style={{ height: `${pos.view * 100}%`, top: `${pos.top * (1 - pos.view) * 100}%` }} onPointerDown={drag} />
          </span>
          <button type="button" aria-label={tr('Scroll down')} disabled={pos.top >= 0.999} onClick={() => by(90)}>
            ▼
          </button>
        </div>
      )}
    </div>
  );
}
