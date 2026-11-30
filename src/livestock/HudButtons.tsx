import type { Dispatch } from 'react';
import { icon } from '../assets';
import { PackIcon } from '../components/Icons';
import type { Action, GameState } from '../state';
import { animalsBadge, careOpen, lifeOf } from './model';
import { activeMeasures, securityOf, theftOpen } from '../security/model';

/** The classic farm's buttons, in its peach style: a badge for jobs and problems, a ! after a theft. */
export function ClassicLifeButtons({ s, dispatch }: { s: GameState; dispatch: Dispatch<Action> }) {
  const n = animalsBadge(s);
  const sick = lifeOf(s.life).issues.length > 0;
  const sec = securityOf(s.security);
  const fresh = sec.reports[0]?.events.some(e => e.kind === 'theft' || e.kind === 'predator') ?? false;
  const col = { width: 56, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 } as const;
  return (
    <>
      <button type="button" className="abs" style={{ left: 651, top: 238, ...col }} onClick={() => dispatch({ type: 'open', modal: { kind: 'animals', tab: sick ? 'health' : 'today' } })} aria-label={careOpen(s) ? `Animals: ${n ? `${n} thing${n === 1 ? '' : 's'} to do` : 'all cared for today'}` : 'Animals: in your care from day 2'}>
        <span className="peach-btn" style={{ width: 56, height: 48.66, position: 'relative' }}>
          <HenIcon />
          {n > 0 && <span className="tr-badge">{n}</span>}
        </span>
        <span className="label" style={{ fontSize: 10 }}>Animals</span>
      </button>
      <button type="button" className="abs" style={{ left: 651, top: 310, ...col }} onClick={() => dispatch({ type: 'open', modal: { kind: 'security', tab: fresh ? 'reports' : 'protect' } })} aria-label={`Security: ${activeMeasures(s).length} measures in place${fresh ? ', a theft last night' : ''}`}>
        <span className="peach-btn" style={{ width: 56, height: 48.66, position: 'relative' }}>
          <ShieldIcon />
          {fresh && <span className="tr-badge">!</span>}
        </span>
        <span className="label" style={{ fontSize: 10 }}>Security</span>
      </button>
    </>
  );
}

/* The farm's ANIMALS and SECURITY buttons (the 3D farm and the classic farm): the animals' jobs and problems waiting,
   and how well the farm is watched tonight. */

export function AnimalsButton({ s, dispatch, style }: { s: GameState; dispatch: Dispatch<Action>; style?: React.CSSProperties }) {
  const n = animalsBadge(s);
  const sick = lifeOf(s.life).issues.length > 0;
  const open = careOpen(s);
  return (
    <button
      type="button"
      className={`hud-round hud-animals${sick ? ' is-sick' : ''}`}
      style={style}
      onClick={() => dispatch({ type: 'open', modal: { kind: 'animals', tab: sick ? 'health' : 'today' } })}
      aria-label={open ? `Animals: ${n ? `${n} thing${n === 1 ? '' : 's'} to do` : 'all cared for today'}` : 'Animals: in your care from day 2'}
    >
      <HenIcon />
      <span>ANIMALS</span>
      {n > 0 && (
        <i className="hud-badge" aria-hidden="true">
          {n}
        </i>
      )}
    </button>
  );
}

export function SecurityButton({ s, dispatch, style }: { s: GameState; dispatch: Dispatch<Action>; style?: React.CSSProperties }) {
  const sec = securityOf(s.security);
  const fresh = sec.reports[0]?.events.some(e => e.kind === 'theft' || e.kind === 'predator') ?? false;
  const measures = activeMeasures(s).length;
  return (
    <button
      type="button"
      className={`hud-round hud-security${fresh ? ' is-alert' : ''}`}
      style={style}
      onClick={() => dispatch({ type: 'open', modal: { kind: 'security', tab: fresh ? 'reports' : 'protect' } })}
      aria-label={`Security: ${measures} measure${measures === 1 ? '' : 's'} in place${fresh ? ', a theft last night' : ''}${theftOpen(s) ? '' : ' (thieves from day 2)'}`}
    >
      <ShieldIcon />
      <span>SECURITY</span>
      {fresh && (
        <i className="hud-badge is-alert" aria-hidden="true">
          !
        </i>
      )}
    </button>
  );
}

export function HenIcon() {
  return <PackIcon src={icon('chicken')} size={30} />;
}

export function ShieldIcon() {
  return <PackIcon src={icon('shield')} size={30} />;
}
