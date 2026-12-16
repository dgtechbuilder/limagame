import { useState } from 'react';
import cowUrl from './art/cow.webp';
import henUrl from './art/hen.webp';
import { CloseX } from '../components/Success';
import { money } from '../money';
import { place } from '../region/model';
import { BUY, buyRoom, type BuyGroup } from './buy';

const PHOTO: Record<Exclude<BuyGroup, 'fish'>, string> = { cows: cowUrl, hens: henUrl };

/** A bag of tilapia fingerlings: a clear hatchery bag of water with small fish in it (there is no photo of the fish). */
function FingerlingBag() {
  const fish = [
    [46, 62, 1],
    [70, 74, -1],
    [52, 88, 1],
    [78, 98, -1],
    [58, 108, 1],
    [42, 80, -1],
  ];
  return (
    <svg viewBox="0 0 120 140" className="buy-an-svg" aria-hidden="true">
      <path d="M48 14h24l-4 12c18 6 30 22 30 46v42c0 12-8 20-20 20H42c-12 0-20-8-20-20V72c0-24 12-40 30-46z" fill="#d8f1fb" stroke="#7cc4e4" strokeWidth="2.5" />
      <path d="M26 60c20 6 48 6 68 0v54c0 10-6 16-16 16H42c-10 0-16-6-16-16z" fill="#8fd3ef" opacity="0.75" />
      <rect x="45" y="8" width="30" height="8" rx="3" fill="#c0432f" />
      {fish.map(([x, y, d], i) => (
        <g key={i} transform={`translate(${x},${y}) scale(${d},1)`}>
          <ellipse cx="0" cy="0" rx="9" ry="4.2" fill="#7c8b6a" />
          <path d="M8 0l6-4v8z" fill="#6a7858" />
          <circle cx="-5.5" cy="-1" r="1" fill="#1d2a1a" />
        </g>
      ))}
      <path d="M34 40c-4 10-5 22-4 34" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.7" fill="none" />
    </svg>
  );
}

/** The card at an empty enclosure on the 3D farm (the cow pen, the coop): how many to buy, what they cost, then Buy.
    The animals come in as soon as it is paid (World.tsx closes the card so the farmer sees them arrive). */
export function BuyAnimals({ group, have, coins, onBuy, onClose, onLearn }: { group: BuyGroup; have: number; coins: number; onBuy: (n: number) => void; onClose: () => void; onLearn?: () => void }) {
  const b = BUY[group];
  const room = buyRoom(group, have, coins);
  const [n, setN] = useState(Math.max(room > 0 ? b.step : 0, Math.min(b.start, room)));
  const total = n * b.price;
  const name = (k: number) => (k === 1 ? b.one : b.many);
  const breed = place()[group];
  return (
    <div className="buy-an" role="dialog" aria-label={`Buy ${b.many} for ${b.where}`}>
      <CloseX onClick={onClose} label="Not now" className="buy-an-x" />
      <div className="buy-an-photo">
        {group === 'fish' ? <FingerlingBag /> : <img src={PHOTO[group]} alt="" draggable={false} />}
        <span className="buy-an-tag">{have === 0 ? `Empty ${b.where.replace(/^the /, '')}` : `${have} ${name(have)} here`}</span>
      </div>
      <div className="buy-an-body">
        <h2 className="lima-sign">
          <span aria-hidden="true">{b.emoji}</span> Buy {b.many}
        </h2>
        <p className="buy-an-line">
          {money(b.price)} each. {b.gives}.
        </p>
        {/* the breed farmers keep where the player farms (src/region) */}
        <p className="buy-an-breed">
          <b>{breed.name}</b> · {breed.line}
        </p>
        {room > 0 ? (
          <>
            <div className="buy-an-count" role="group" aria-label={`How many ${b.many}`}>
              <button type="button" className="buy-an-step" onClick={() => setN(k => Math.max(b.step, k - b.step))} disabled={n <= b.step} aria-label={b.step > 1 ? `A bag of ${b.step} fewer` : `One ${b.one} fewer`}>
                −
              </button>
              <b aria-live="polite">
                {n} {name(n)}
              </b>
              <button type="button" className="buy-an-step" onClick={() => setN(k => Math.min(room, k + b.step))} disabled={n >= room} aria-label={b.step > 1 ? `A bag of ${b.step} more` : `One more ${b.one}`}>
                +
              </button>
            </div>
            <p className="buy-an-sum">
              {money(total)} · {money(coins - total)} left after
            </p>
            <button type="button" data-pad-primary className="buy-an-go" onClick={() => onBuy(n)} aria-label={`Buy ${n} ${name(n)} for ${money(total)}`}>
              Buy {n} {name(n)} · {money(total)}
            </button>
          </>
        ) : (
          <p className="buy-an-sum is-short">{have >= b.max ? `T${b.where.slice(1)} is full: at most ${b.max} ${b.many}.` : `You need ${money(b.price * b.step)} for ${b.step > 1 ? `a bag of ${b.step}` : `one ${b.one}`}.`}</p>
        )}
        {onLearn && (
          <button type="button" className="set-link buy-an-learn" onClick={onLearn}>
            Or learn it step by step: the pond training
          </button>
        )}
      </div>
    </div>
  );
}
