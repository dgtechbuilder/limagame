import type { RaidBeat } from '../world/raid';
import { greens } from '../region/model';

/** What is said over the farm as each part of the raid plays (the farm itself is src/world/raid.ts). */
const LINES: Record<Exclude<RaidBeat, 'over'>, (name: string) => { title: string; text: string }> = {
  calm: name => ({ title: 'Your farm, week 10', text: `It is coming back, ${name}. The crops are tall and harvest is days away.` }),
  swarm: () => ({ title: 'What is that cloud?', text: 'Desert locusts, millions of them, riding the wind.' }),
  eat: () => ({ title: 'They eat everything green', text: `The maize, the ${greens()}, the beans, every leaf on the trees.` }),
  fire: () => ({ title: 'Fire!', text: 'Smoky fires were lit to drive the swarm off. The wind threw the sparks onto the farm.' }),
  ash: () => ({ title: 'The swarm moves on', text: 'The fires burn out. There is not much left to burn.' }),
};

/** The words over the locust raid, a way to skip it, and the card that starts the rebuilding. */
export function RaidScene({ beat, name, onSkip, onRebuild }: { beat: RaidBeat; name: string; onSkip: () => void; onRebuild: () => void }) {
  if (beat === 'over')
    return (
      <div className="abs raid is-over" style={{ inset: 0 }}>
        <div className="raid-card" role="dialog" aria-label="Start again">
          <h2 className="lima-sign">Start again, {name}</h2>
          <p>The crops, the trees and most of the buildings are gone. The farmhouse, the tool shed and the soil were saved.</p>
          <p>Plant first, then build the farm back one area at a time.</p>
          <button type="button" data-pad-primary className="buy-an-go" onClick={onRebuild}>
            Rebuild my farm
          </button>
        </div>
      </div>
    );
  const l = LINES[beat](name);
  return (
    <div className={`abs raid is-${beat}`} style={{ inset: 0 }}>
      <p className="raid-line" aria-live="polite" key={beat}>
        <b>{l.title}</b>
        <span>{l.text}</span>
      </p>
      <button type="button" className="raid-skip" onClick={onSkip}>
        Skip ›
      </button>
    </div>
  );
}
