import { Fragment, useEffect } from 'react';
import { CloseX } from '../components/Success';
import { FORECASTS, farmName, isResting, type StepKey, type Trial, type TrialHazard } from './model';
import { chainsOf, type Cause } from './chains';

/* What leads to what: every farm's water, soil cover and pest control beside the problems each makes likely in the six
   days (src/trials/chains.ts). While planning, a box opens that choice; once planted it is only for reading. */

const HEAD: { cause: Cause; icon: string; label: string }[] = [
  { cause: 'water', icon: '💧', label: 'Water' },
  { cause: 'cover', icon: '🌿', label: 'Soil cover' },
  { cause: 'pests', icon: '🐛', label: 'Pest control' },
];
const WORD = { low: 'low', some: 'some', high: 'high' } as const;

export function Causes({ tr, short, onPick, onClose }: { tr: Trial; short: Record<TrialHazard, string>; onPick?: (farm: number, key: StepKey) => void; onClose: () => void }) {
  useEffect(() => {
    // this pop-up closes first; the page under it stays
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopImmediatePropagation();
      onClose();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);
  return (
    <div className="abs ending" style={{ inset: 0 }} onClick={onClose} role="dialog" aria-label="What leads to what">
      <div className="tr-card tr-causes" onClick={e => e.stopPropagation()}>
        <CloseX onClick={onClose} />
        <p className="tr-card-title lima-sign">What leads to what</p>
        <p className="tr-card-small">
          {FORECASTS[tr.forecast].label}. The bars show how likely each problem is in the six days.{onPick ? ' Tap a box to change it.' : ''}
        </p>
        <div className="trc-grid">
          <span />
          {HEAD.map(h => (
            <b key={h.cause} className="trc-head">
              <span aria-hidden="true">{h.icon}</span> {h.label}
            </b>
          ))}
          {tr.plans.map((_, i) => (
            <Fragment key={i}>
              <b className="trc-farm">{farmName(i)}</b>
              {isResting(tr, i) ? (
                <span className="trc-rest">Resting this cycle</span>
              ) : (
                chainsOf(tr, i).map(c => {
                  const body = (
                    <>
                      <span className="trc-choice">
                        <b>{c.choice}</b>
                        {c.litres && (
                          <small>
                            {c.litres.have} of {c.litres.need} L
                          </small>
                        )}
                      </span>
                      {c.leads.map(l => (
                        <span key={l.hazard} className={`trc-lead is-${l.risk}`}>
                          <span>{short[l.hazard]}</span>
                          <i aria-hidden="true">
                            <u style={{ width: `${Math.max(3, Math.round(l.chance * 100))}%` }} />
                          </i>
                          <small>{WORD[l.risk]}</small>
                        </span>
                      ))}
                    </>
                  );
                  const label = `${farmName(i)}, ${c.choice}: ${c.leads.map(l => `${short[l.hazard]} ${WORD[l.risk]}`).join(', ')}`;
                  return onPick ? (
                    <button key={c.cause} type="button" className="trc-cell" onClick={() => onPick(i, c.step)} aria-label={`${label}. Tap to change`}>
                      {body}
                    </button>
                  ) : (
                    <span key={c.cause} className="trc-cell" role="group" aria-label={label}>
                      {body}
                    </span>
                  );
                })
              )}
            </Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}
