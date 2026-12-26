import { useState } from 'react';
import { FRAME_GEOM, LimaFrame } from '../components/Lima';
import { GoldButton } from '../components/ui';
import { GROWTH } from '../inspect/growth';
import { artOf } from '../inspect/growthArt';
import type { SubjectId } from '../inspect/types';
import { greens } from '../region/model';
import { startersHere, type StarterCrop } from '../trials/model';

/* The starter plant: the first time a new farmer walks into the farm (after the story's look back at last season's
   harvest and the first checks), they pick one of five crops to grow on Farm 1 in the first planting period, beside
   the sukuma wiki on Farm 2 (Dean, 2026-12-03). Each card shows the grown plant from its exam pictures
   (src/inspect/art). Nothing else on the farm can be used until one is picked. */

const PIC: Record<StarterCrop, SubjectId> = { maize: 'plant', beans: 'beans', spinach: 'spinach', cabbage: 'cabbage', yam: 'yam' };

function picOf(id: StarterCrop) {
  const g = GROWTH[PIC[id]]!;
  return artOf(g, g.full);
}

export function StarterPicker({ onPick }: { onPick: (crop: StarterCrop) => void }) {
  const [at, setAt] = useState<StarterCrop | null>(null);
  const offered = startersHere();
  const picked = offered.find(c => c.id === at);
  return (
    <div className="abs starter" style={{ inset: 0 }} role="dialog" aria-modal="true" aria-label="Pick your starter plant">
      <div className="scrim" />
      <div className="modal-frame" style={{ left: 116, top: 32, width: 647, height: 346 }}>
        <LimaFrame className="frame-img" g={FRAME_GEOM.wide} />
        <p className="modal-title" style={{ top: FRAME_GEOM.wide.plank.y, height: FRAME_GEOM.wide.plank.h * (60 / 66), fontSize: 15 }}>
          Pick your starter plant
        </p>
      </div>
      <div className="panel starter-body" style={{ left: 138, top: 72, width: 602, height: 270 }}>
        <p className="ui-lead starter-lead">You learned from last season’s harvest. Now choose one crop to start with: it grows on Farm 1, beside the {greens()}.</p>
        <div className="starter-cards" role="radiogroup" aria-label="Starter plants">
          {offered.map(c => (
            <button
              key={c.id}
              type="button"
              role="radio"
              aria-checked={at === c.id}
              data-crop={c.id}
              className={`ui-tile starter-card${at === c.id ? ' is-on' : ''}`}
              onClick={() => setAt(c.id)}
            >
              <span className="starter-pic">
                <img src={picOf(c.id)} alt="" draggable={false} />
              </span>
              <b>{c.label}</b>
              <span className="starter-line">{c.line}</span>
              <i>{c.weeks}</i>
            </button>
          ))}
        </div>
        <GoldButton className="pp-main starter-go" selected={!picked} onClick={() => picked && onPick(picked.id)}>
          {picked ? `Plant ${picked.label.toLowerCase()} on Farm 1` : 'Tap a plant to choose it'}
        </GoldButton>
      </div>
    </div>
  );
}
