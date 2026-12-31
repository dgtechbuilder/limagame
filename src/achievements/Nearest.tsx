import { ACHIEVEMENTS, achOfSave, progressOf } from './model';
import { achClock, viewOf } from './track';
import { money, withMoney } from '../money';
import type { GameState } from '../state';

/* The badge that is closest to being won, with its real count: shown where a round of work ends. The daily badges are
   left out: a streak is not something to play one more round for. Nothing is shown until something has been started. */
export function NearestBadge({ s }: { s: GameState }) {
  if (s.fs.phase !== 'done') return null;
  const a = achOfSave(s.ach);
  const v = viewOf(s, a, achClock.today());
  const x = ACHIEVEMENTS.filter(b => b.game !== 'daily' && !a.won[b.id] && b.need > 1 && b.value(v) > 0 && b.value(v) < b.need).sort((p, q) => progressOf(q, v) - progressOf(p, v))[0];
  if (!x) return null;
  const n = (k: number) => (x.id.startsWith('coins') ? money(k) : Math.floor(k).toLocaleString('en-US'));
  const p = progressOf(x, v);
  return (
    <div className="ach-nearest" aria-label={`Nearest badge: ${x.name}, ${n(x.value(v))} of ${n(x.need)}`}>
      <span aria-hidden="true">{x.icon}</span>
      <span>
        Nearest badge: <b>{x.name}</b> · {withMoney(x.goal)}
      </span>
      <span className="ach-meter" aria-hidden="true">
        <span style={{ width: `${Math.max(3, Math.min(98, p * 100))}%` }} />
      </span>
      <b>
        {n(x.value(v))} / {n(x.need)}
      </b>
    </div>
  );
}
