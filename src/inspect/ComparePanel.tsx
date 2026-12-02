import { photoByKey, photoSrc, type Credit, type Photo } from '../rounds/photos';
import { compareOf, type Shot } from './compare';
import credits from './photos/credits.json';

/* The corner of the plant exam that shows an early sign on a real plant beside the same part of a healthy one
   (src/inspect/compare.ts), while the sign waits for the player to fix it, plan it or leave it. A photo not found
   yet shows a labelled empty frame. */

const files = import.meta.glob('./photos/**/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const CREDITS = credits as unknown as Record<string, Credit>;

function photoOf(key: string): Photo | undefined {
  if (key.startsWith('r:')) return photoByKey(key.slice(2));
  const url = files[`./photos/${key}.webp`];
  return url ? { url, key, ...(CREDITS[key] ?? { title: '', page: '', author: 'Unknown', license: '' }) } : undefined;
}

function Side({ shot, kind }: { shot: Shot; kind: 'sick' | 'well' }) {
  const p = photoOf(shot.key);
  return (
    <figure className={`cmp-side is-${kind}${p ? '' : ' is-missing'}`} data-photo={shot.key}>
      <span className="cmp-tag">{kind === 'sick' ? 'What you found' : 'Healthy'}</span>
      {p ? (
        <img src={photoSrc(p)} alt={shot.caption} loading="lazy" draggable={false} />
      ) : (
        <span className="cmp-empty" role="img" aria-label={`Photo to come: ${shot.caption}`}>
          Photo to come
        </span>
      )}
      <figcaption>
        {shot.caption}
        {p && (
          <a className="cmp-credit" href={p.page} target="_blank" rel="noreferrer" title={p.title}>
            Photo: {p.author} · {p.license}
          </a>
        )}
      </figcaption>
    </figure>
  );
}

/** The two photos for an early sign of a crop, or nothing when it has none. */
export function ComparePanel({ id }: { id: string }) {
  const c = compareOf(id);
  if (!c) return null;
  return (
    <aside className="cmp" key={id} aria-label="On a real plant">
      <p className="cmp-head">On a real plant</p>
      <Side shot={c.sick} kind="sick" />
      <Side shot={c.well} kind="well" />
    </aside>
  );
}
