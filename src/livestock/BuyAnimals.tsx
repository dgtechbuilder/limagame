import { useState } from 'react';
import cowUrl from './art/cow.webp';
import henUrl from './art/hen.webp';
import { CloseX } from '../components/Success';
import { money } from '../money';
import type { Group } from './config';
import { BUY, buyRoom } from './buy';

const PHOTO: Record<Group, string> = { cows: cowUrl, hens: henUrl };

/** The card at an empty enclosure on the 3D farm (the cow pen, the coop): how many to buy, what they cost, then Buy.
    The animals come in as soon as it is paid (World.tsx closes the card so the farmer sees them arrive). */
export function BuyAnimals({ group, have, coins, onBuy, onClose }: { group: Group; have: number; coins: number; onBuy: (n: number) => void; onClose: () => void }) {
  const b = BUY[group];
  const room = buyRoom(group, have, coins);
  const [n, setN] = useState(Math.max(room > 0 ? 1 : 0, Math.min(b.start, room)));
  const total = n * b.price;
  const name = (k: number) => (k === 1 ? b.one : b.many);
  return (
    <div className="buy-an" role="dialog" aria-label={`Buy ${b.many} for ${b.where}`}>
      <CloseX onClick={onClose} label="Not now" className="buy-an-x" />
      <div className="buy-an-photo">
        <img src={PHOTO[group]} alt="" draggable={false} />
        <span className="buy-an-tag">{have === 0 ? `Empty ${b.where.replace(/^the /, '')}` : `${have} ${name(have)} here`}</span>
      </div>
      <div className="buy-an-body">
        <h2>
          <span aria-hidden="true">{b.emoji}</span> Buy {b.many}
        </h2>
        <p className="buy-an-line">
          {money(b.price)} each. {b.gives}.
        </p>
        {room > 0 ? (
          <>
            <div className="buy-an-count" role="group" aria-label={`How many ${b.many}`}>
              <button type="button" className="buy-an-step" onClick={() => setN(k => Math.max(1, k - 1))} disabled={n <= 1} aria-label={`One ${b.one} fewer`}>
                −
              </button>
              <b aria-live="polite">
                {n} {name(n)}
              </b>
              <button type="button" className="buy-an-step" onClick={() => setN(k => Math.min(room, k + 1))} disabled={n >= room} aria-label={`One more ${b.one}`}>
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
          <p className="buy-an-sum is-short">{have >= b.max ? `T${b.where.slice(1)} is full: at most ${b.max} ${b.many}.` : `You need ${money(b.price)} for one ${b.one}.`}</p>
        )}
      </div>
    </div>
  );
}
