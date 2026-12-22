import { CloseX } from '../components/Success';
import { money } from '../money';
import { AREAS, BUILD_POINTS, builtAreas, type Area } from './areas';
import type { GameState } from '../state';

/** The card at a cleared site on the 3D farm: what the area brings, what it costs, then Build. It goes up as soon as
    it is paid (World.tsx closes the card so the farmer sees it rise). */
export function BuildArea({ area, s, onBuild, onClose }: { area: Area; s: Pick<GameState, 'areas' | 'coins' | 'raid'>; onBuild: () => void; onClose: () => void }) {
  const short = s.coins < area.price;
  const name = area.name.toLowerCase();
  return (
    <div className="buy-an build-area" role="dialog" aria-label={`Build the ${name}`}>
      <CloseX onClick={onClose} label="Not now" className="buy-an-x" />
      <div className="buy-an-photo">
        <span className="build-area-pic" aria-hidden="true">
          {area.emoji}
        </span>
        <span className="buy-an-tag">{s.raid === 'over' ? 'Burnt to the ground' : 'Cleared ground'}</span>
      </div>
      <div className="buy-an-body">
        <h2 className="lima-sign">Build the {name}</h2>
        <p className="buy-an-line">{area.gives}.</p>
        <p className="buy-an-breed">
          <b>
            {builtAreas(s).length} of {AREAS.length}
          </b>{' '}
          areas standing · +{BUILD_POINTS} points for this one
        </p>
        <p className={`buy-an-sum${short ? ' is-short' : ''}`}>{short ? `You need ${money(area.price)} and have ${money(s.coins)}. Sell a harvest first.` : area.price ? `${money(area.price)} · ${money(s.coins - area.price)} left after` : 'Free: your neighbours are helping'}</p>
        {!short && (
          <button type="button" data-pad-primary className="buy-an-go" onClick={onBuild}>
            {area.price ? `Build it · ${money(area.price)}` : 'Build it · free'}
          </button>
        )}
      </div>
    </div>
  );
}
