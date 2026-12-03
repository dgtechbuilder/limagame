import type { CSSProperties, ReactNode } from 'react';
import { INK } from '../../art/anime';
import { FOOT, ROW, growthOf, picBox, rowsY as rowsYOf, spotAt, type Growth, type Stage } from '../growth';
import { artOf } from '../growthArt';
import { subjectOf } from '../subjects';
import type { SubjectId } from '../types';

/* A crop up close, drawn like the cow in her pen (src/livestock/ExamScene.tsx): Dean's pictures of the maize, beans,
   tomatoes, cabbage and spinach growing (src/inspect/growth.ts), the plant at today's stage of the season, its white
   cut away, standing in its row on the 480 × 270 scene. The ground in front is cut away so the roots show in the soil
   (drawn here for the beans and tomatoes, whose pictures stop at the soil). Round it is what a field check looks at
   besides the plant: the soil-moisture probe, the drip line and its emitter, the mulch, the weeds, the pest trap on
   its stake and the next plants in the row; a tomato has its stake and ties. Early signs (src/inspect/earlyFarm.ts)
   are drawn over the picture at the part they show on; `r` holds the red ones (a dry spell). */

const SW = 1.3;
/** the ground: the field's surface from SURFACE back, the cut soil face from GROUND down */
const SURFACE = 186;
const GROUND = FOOT + 2;

const SOIL = '#93603b';
const SOIL_DARK = '#7a4c2c';
const SOIL_TOP = '#c9b07c';

/** A plant at a stage, its foot at (x, foot), `k` times its close-up size; `clip` hides its roots under the field. */
function Pic({ g, stage, x, foot, k = 1, clip, flip, style }: { g: Growth; stage: Stage; x: number; foot: number; k?: number; clip?: string; flip?: boolean; style?: CSSProperties }) {
  const b = picBox(g, stage, x, foot, k);
  return (
    <g clipPath={clip ? `url(#${clip})` : undefined}>
      <image href={artOf(g, stage)} x={b.x} y={b.y} width={b.w} height={b.h} preserveAspectRatio="none" transform={flip ? `translate(${2 * x} 0) scale(-1 1)` : undefined} style={style} />
    </g>
  );
}

export function PlantScene({ uid, e, r, stage: st, crop = 'plant' }: { uid: string; e: Set<string>; r: Set<string>; stage?: Stage; crop?: SubjectId }) {
  const g = growthOf(crop)!;
  const stage = st && g.pic[st] ? st : g.full;
  const dry = r.has('dry');
  const roll = (dry || e.has('leafRoll')) && stage !== 'dry';
  const lean = e.has('lodging');
  const at = (id: string, dx = 0, dy = 0) => {
    const p = spotAt(g, stage, id);
    return p ? { x: p.x + dx, y: p.y + dy } : null;
  };
  /** an early sign showing on a part (the bed's signs are drawn the same under every crop) */
  const early = subjectOf(crop).early;
  const on = (part: string) => early.some(x => x.part === part && e.has(x.id));
  const above = g.pic[stage].above;
  const P = (p: { x: number; foot: number; k?: number; clip?: string; flip?: boolean; style?: CSSProperties }) => <Pic g={g} stage={stage} {...p} />;
  const stake = at('stake');
  const tassel = at('tassel');
  const whorl = at('whorl');
  const under = at('under');
  const lower = at('lower');
  const stem = at('stem');
  const silk = at('silk');
  const cob = at('cob');
  const base = at('base');
  const rowsY = rowsYOf(g, stage);
  return (
    <g stroke={INK} strokeWidth={SW} strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={dry ? '#f1cb81' : '#f2e4c7'} />
          <stop offset="1" stopColor={dry ? '#f6dfac' : '#efdab5'} />
        </linearGradient>
        <linearGradient id={`${uid}-soil`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={SOIL} />
          <stop offset="1" stopColor={SOIL_DARK} />
        </linearGradient>
        {/* the plant's own shape: signs drawn on its leaves stay on them */}
        <mask id={`${uid}-plant`} style={{ maskType: 'alpha' }}>
          <P x={250} foot={FOOT} />
        </mask>
        <mask id={`${uid}-row`} style={{ maskType: 'alpha' }}>
          <P x={ROW.x} foot={ROW.foot} k={ROW.k} />
        </mask>
        <clipPath id={`${uid}-above`}>
          <rect x={-400} y={-300} width={1280} height={300 + GROUND - 2} />
        </clipPath>
      </defs>

      {/* the sky, and the field behind: rows of the same crop at the same stage, fading back */}
      <rect x={-400} y={-300} width={1280} height={520} fill={`url(#${uid}-sky)`} stroke="none" />
      {dry && (
        <g stroke="none">
          <circle cx={92} cy={46} r={22} fill="#ffd36b" opacity={0.5} />
          <circle cx={92} cy={46} r={14} fill="#ffc23d" />
        </g>
      )}
      <path d={`M-400,${SURFACE - 16} C-200,${SURFACE - 22} 0,${SURFACE - 18} 240,${SURFACE - 20} C480,${SURFACE - 22} 700,${SURFACE - 16} 880,${SURFACE - 18} L880,${SURFACE + 4} L-400,${SURFACE + 4} Z`} fill={dry ? '#d8c487' : '#cdd29a'} stroke="none" />
      {[-30, 10, 50, 132, 172, 330, 370, 452, 492].map((x, i) => (
        <P key={x} x={x} foot={SURFACE - 8 + (i % 2) * 3} k={0.42 + (i % 3) * 0.03} clip={`${uid}-above`} flip={i % 2 === 1} />
      ))}
      <rect x={-400} y={-300} width={1280} height={300 + SURFACE} fill={dry ? '#f6dfac' : '#f2e4c7'} opacity={0.5} stroke="none" />

      {/* the field's surface, and the soil cut away in front */}
      <path d={`M-400,${SURFACE} C-200,${SURFACE - 3} 0,${SURFACE + 1} 240,${SURFACE - 1} C480,${SURFACE - 3} 700,${SURFACE + 1} 880,${SURFACE} L880,${GROUND} L-400,${GROUND} Z`} fill={dry ? '#d6be86' : SOIL_TOP} stroke="none" />
      <rect x={-400} y={GROUND} width={1280} height={200} fill={`url(#${uid}-soil)`} stroke="none" />
      <path d={`M-400,${GROUND} H880`} fill="none" />
      {/* layers and stones in the cut face, and an earthworm: living soil */}
      <path d="M-400,240 C-200,236 0,244 160,239 C330,234 520,244 880,238" fill="none" stroke="#86553a" strokeWidth={1} opacity={0.7} />
      <g fill="#b5926a" stroke="none" opacity={0.85}>
        <ellipse cx={36} cy={232} rx={4} ry={2.6} />
        <ellipse cx={118} cy={252} rx={3} ry={2} />
        <ellipse cx={330} cy={254} rx={4.4} ry={2.6} />
        <ellipse cx={420} cy={232} rx={3} ry={2} />
        <ellipse cx={460} cy={254} rx={3.6} ry={2.2} />
      </g>
      <path d="M62,248 c4,-3 8,3 12,0 c4,-3 7,2 10,0" fill="none" stroke="#d98a7a" strokeWidth={2} />
      {/* roots for the crops whose pictures stop at the soil: the beans with their nitrogen nodules */}
      {(crop === 'beans' || crop === 'tomato') && <Roots k={Math.min(1, 0.45 + above / 330)} nodules={crop === 'beans' && stage !== 'seedling' && stage !== 'dry' && !e.has('noNodules')} />}

      {/* the plants either side in the row */}
      <P x={96} foot={ROW.foot + 2} k={ROW.k * 0.94} clip={`${uid}-above`} flip />
      <P x={ROW.x} foot={ROW.foot} k={ROW.k} clip={`${uid}-above`} style={crop !== 'plant' && on('rows') ? { filter: 'sepia(0.6) saturate(0.85) hue-rotate(-14deg) brightness(1.04)' } : undefined} />
      {e.has('streak') && (
        <g fill="none" stroke="#f1df63" strokeWidth={1.4} opacity={0.95} mask={`url(#${uid}-row)`}>
          <path d={`M${ROW.x - 18},${rowsY + 6} l7,-2 m3,-1 l6,-2 M${ROW.x - 20},${rowsY + 10} l5,-1 m3,0 l7,-2`} />
          <path d={`M${ROW.x + 6},${rowsY - 4} l6,1 m3,1 l7,2 M${ROW.x + 7},${rowsY + 1} l5,1 m3,1 l6,1`} />
        </g>
      )}

      {/* the drip line along the row, and its emitter by the plant */}
      <path d={`M-400,${GROUND - 4} H880`} fill="none" stroke="#2d2d2d" strokeWidth={2.6} />
      {on('drip') ? (
        <g>
          <ellipse cx={190} cy={GROUND - 2} rx={11} ry={2.4} fill="#e2cd98" stroke="none" />
          <circle cx={190} cy={GROUND - 4} r={3.2} fill="#3c3c3c" />
          <path d={`M187,${GROUND - 9} l-1,-2 M193,${GROUND - 9} l1,-2 M190,${GROUND - 10} v-2`} fill="none" stroke="#d8c08a" strokeWidth={1} />
        </g>
      ) : (
        <g>
          <ellipse cx={190} cy={GROUND - 1} rx={16} ry={3.4} fill="#8a6440" stroke="none" />
          <circle cx={190} cy={GROUND - 4} r={3.2} fill="#3c3c3c" />
          <path className="ex-drip is-slow" d={`M190,${GROUND} c-1.6,2.4 -1.6,4 0,4.6 c1.6,-0.6 1.6,-2.2 0,-4.6 Z`} fill="#8fd0ea" strokeWidth={0.7} />
        </g>
      )}

      {/* the soil-moisture probe: a dial on a rod pushed into the root zone */}
      <Probe dry={on('moisture') || dry} />

      {/* the mulch round the plants, or bare and cracking */}
      {on('soil') ? (
        <g fill="none" stroke="#8a6440" strokeWidth={0.8}>
          <path d="M314,202 l6,-2 l4,3 l7,-2 l5,2 M326,196 l2,4 l-1,3 M338,206 l6,-3 l3,2 l8,-1 M350,198 l2,3 l5,1 l6,-3 M330,190 l5,1 l3,-2 l6,1" />
        </g>
      ) : (
        <g stroke="none">
          {[
            [318, 202, -8],
            [332, 206, 12],
            [346, 199, -4],
            [360, 204, 8],
            [326, 195, 20],
            [352, 208, -14],
            [368, 197, 4],
            [338, 192, -10],
          ].map(([x, y, a]) => (
            <rect key={`${x}-${y}`} x={x - 6} y={y - 1.2} width={12} height={2.4} rx={1.2} fill={(x + y) % 3 ? '#d9b866' : '#c49d4e'} transform={`rotate(${a} ${x} ${y})`} />
          ))}
        </g>
      )}

      {/* the weeds round the base */}
      {on('weeds') ? (
        <g fill="#7cbf4a" transform={`translate(300 ${GROUND - 4}) scale(0.72) translate(-300 -222)`}>
          <path d="M290,222 C286,210 292,202 298,198 C298,208 296,216 296,222 Z" />
          <path d="M300,222 C304,208 314,204 322,204 C314,212 308,218 306,222 Z" />
          <path d="M308,222 C308,212 300,206 292,204 C300,212 302,218 302,222 Z" />
          <path d="M282,222 C278,214 280,208 284,204 C286,212 286,218 288,222 Z" />
          <circle cx={299} cy={197} r={2.2} fill="#f2d24a" />
          <circle cx={284} cy={203} r={1.8} fill="#f2d24a" />
        </g>
      ) : (
        <path d={`M300,${GROUND - 4} C300,${GROUND - 10} 304,${GROUND - 12} 306,${GROUND - 14}`} fill="none" stroke="#7cbf4a" strokeWidth={1.4} />
      )}

      {/* the pheromone trap on its stake */}
      <Trap moths={on('trap')} card={crop === 'spinach' || crop === 'yam'} />

      {/* a tomato's stake, behind the plant */}
      {stake && <rect x={260} y={FOOT - above * 0.8} width={3.6} height={above * 0.8 + 18} rx={1} fill="#b48a56" strokeWidth={0.8} />}

      {/* the plant, its shadow, and what shows on it */}
      <ellipse cx={252} cy={GROUND - 3} rx={26} ry={3.6} fill="rgba(60,40,30,0.2)" stroke="none" />
      {lean && <path d={`M236,${GROUND - 1} C242,${GROUND + 5} 258,${GROUND + 5} 266,${GROUND - 1}`} fill="#6e4a2e" stroke="none" />}
      <g transform={lean ? `rotate(5 250 ${FOOT})` : undefined}>
        <P x={250} foot={FOOT} style={roll ? { filter: 'saturate(0.6) sepia(0.25) brightness(0.97)' } : undefined} />
        {e.has('smut') && tassel && (
          <g strokeWidth={0.7} transform={`translate(${tassel.x} ${tassel.y})`}>
            {/* smut galls: swollen grey lumps on the tassel, one split and black inside */}
            <path d="M-6,2 C-8,-2 -4,-5 -1,-3 C1,-6 6,-4 5,0 C8,2 5,6 1,5 C-2,8 -7,6 -6,2 Z" fill="#c9cdd0" />
            <path d="M4,8 C3,5 7,4 8,7 C10,8 8,11 6,10 C4,11 3,10 4,8 Z" fill="#c9cdd0" />
            <path d="M-1,0 C0,-1 2,-1 2,1 C1,2 -1,2 -1,0 Z" fill="#2f2f2f" stroke="none" />
            <path d="M-4,1 q1,-2 3,-2 M5,7 q1,-1 2,0" fill="none" stroke="#fff" strokeWidth={0.6} opacity={0.8} />
          </g>
        )}
        {e.has('whorlFrass') && whorl && (
          <g transform={`translate(${whorl.x} ${whorl.y})`}>
            {/* ragged holes in the young leaves, wet frass at the joint, the caterpillar half out */}
            <g fill="#f2e4c7" stroke="none">
              <path d="M-9,-5 l2.2,-1.4 l1.4,2 l-2,1.6 Z" />
              <path d="M6,-7 l2.4,-0.6 l0.8,2.2 l-2.4,0.8 Z" />
              <path d="M7,-1 l2.2,0 l0.4,2 l-2.2,0.4 Z" />
            </g>
            <g fill="#d8c08a" stroke="none">
              <circle cx={-2} cy={2} r={1.5} />
              <circle cx={2} cy={-1} r={1.3} />
              <circle cx={3} cy={4} r={1.6} />
              <circle cx={-3} cy={6} r={1.1} />
              <circle cx={1} cy={7} r={1.2} />
            </g>
            <path d="M2,-3 C6,-5 10,-4 11,-1" fill="none" stroke="#a8c86a" strokeWidth={2.2} />
            <path d="M5,-4 l0,1.6 M8,-4 l0,1.8" fill="none" strokeWidth={0.5} />
          </g>
        )}
        {e.has('aphids') && under && (
          <g fill="#2f4a2a" stroke="none" mask={`url(#${uid}-plant)`}>
            <g transform={`translate(${under.x} ${under.y})`}>
            <ellipse cx={0} cy={0} rx={8} ry={6} fill="#fff" opacity={0.2} />
            {[
              [-3, -4],
              [0, -1],
              [3, -3],
              [-1, 3],
              [4, 2],
              [-5, 1],
              [1, 5],
              [6, -1],
            ].map(([x, y]) => (
              <ellipse key={`${x}-${y}`} cx={x} cy={y} rx={1.3} ry={0.9} />
            ))}
            </g>
          </g>
        )}
        {e.has('yellowV') && lower && (
          <g fill="none" stroke="none" mask={`url(#${uid}-plant)`}>
            <g transform={`translate(${lower.x} ${lower.y})`}>
            <path d="M18,-6 C6,-5 -4,-2 -18,6" stroke="#e8d24a" strokeWidth={7} opacity={0.75} />
            <path d="M18,-6 C6,-5 -4,-2 -18,6" stroke="#f6eb9a" strokeWidth={2} />
            </g>
          </g>
        )}
        {e.has('stemHole') && stem && (
          <g transform={`translate(${stem.x} ${stem.y})`}>
            <circle cx={0.6} cy={-2} r={1.6} fill="#3a2414" strokeWidth={0.6} />
            <g fill="#d8c08a" stroke="none">
              <circle cx={2} cy={2} r={0.9} />
              <circle cx={0} cy={4.5} r={0.7} />
              <circle cx={2.5} cy={6} r={0.8} />
            </g>
          </g>
        )}
        {e.has('silkCut') && silk && (
          <g transform={`translate(${silk.x} ${silk.y})`}>
            {/* a blister beetle on the silk, and cut strands below */}
            <g fill="#d9a02a" strokeWidth={0.6}>
              <ellipse cx={0} cy={-1} rx={2.6} ry={1.7} />
              <path d="M-2,-2.5 l-1.4,-1.2 M2,-2.5 l1.4,-1.2" fill="none" />
            </g>
            <path d="M-4,8 l2,1 M-1,12 l1.6,1.4 M-6,14 l2,0.6" fill="none" stroke="#6b4a2a" strokeWidth={0.8} />
          </g>
        )}
        {e.has('earHole') && cob && (
          <g transform={`translate(${cob.x} ${cob.y})`}>
            <circle cx={1} cy={4} r={1.8} fill="#4a2e14" strokeWidth={0.6} />
            <g fill="#c9a45a" stroke="none">
              <circle cx={3} cy={8} r={0.9} />
              <circle cx={0} cy={9} r={0.8} />
            </g>
          </g>
        )}
        {crop !== 'plant' && <CropMarks e={e} at={at} mask={`url(#${uid}-plant)`} />}
      </g>
      {lean && <path d={`M240,${GROUND - 2} C238,${GROUND - 8} 242,${GROUND - 12} 246,${GROUND - 12} M262,${GROUND - 2} C264,${GROUND - 8} 260,${GROUND - 12} 256,${GROUND - 12}`} fill="none" stroke="#c9b27e" strokeWidth={1.4} />}
      {stake && <Ties stake={stake} above={above} tight={e.has('tightTie')} />}
      {e.has('flowerDrop') && (
        <g fill="#d9b7e2" strokeWidth={0.6}>
          {/* the dropped flowers, lying on the soil by the stem */}
          <ellipse cx={232} cy={GROUND - 3} rx={2.4} ry={1.4} />
          <ellipse cx={241} cy={GROUND - 1.6} rx={2} ry={1.2} />
          <ellipse cx={266} cy={GROUND - 2.4} rx={2.2} ry={1.3} />
        </g>
      )}
      {e.has('cabCutworm') && (
        <g strokeWidth={0.7}>
          {/* a grey cutworm curled in a C on the soil by the stem */}
          <path d={`M262,${GROUND - 1} C258,${GROUND - 1} 257,${GROUND - 7} 262,${GROUND - 8} C267,${GROUND - 8} 269,${GROUND - 4} 266,${GROUND - 2} L265,${GROUND - 4} C266,${GROUND - 6} 260,${GROUND - 6} 261,${GROUND - 3} Z`} fill="#8d8a80" />
          <circle cx={266} cy={GROUND - 2.4} r={1.1} fill="#4a3a2a" />
        </g>
      )}
      {e.has('clubroot') && base && (
        <g fill="#e6d3a6" strokeWidth={0.8}>
          {/* clubroot: the roots swollen into lumps */}
          <ellipse cx={base.x - 2} cy={base.y - 12} rx={5} ry={7} />
          <ellipse cx={base.x + 7} cy={base.y - 2} rx={4} ry={5.4} />
          <ellipse cx={base.x - 9} cy={base.y + 2} rx={3.4} ry={4.6} />
        </g>
      )}
      {e.has('grubs') && base && (
        <g strokeWidth={0.7}>
          <Grub x={base.x + 8} y={base.y - 2} />
          <Grub x={base.x - 16} y={base.y + 3} flip />
        </g>
      )}
    </g>
  );
}

/** A white grub curled in a C, its brown head at one end. */
function Grub({ x, y, flip }: { x: number; y: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
      <path d="M-4,-1 C-4,-5 3,-6 4,-1 C4,2 1,3 -1,2 L-1,0 C1,0 1.6,-2 0,-2.6 C-2,-3 -2.6,-1 -2,1 Z" fill="#f3ecd8" />
      <circle cx={-2.6} cy={1.4} r={1.3} fill="#b0722e" />
    </g>
  );
}

/** The soil-moisture probe: a dial (dry, moist, wet) on a rod pushed into the root zone. */
function Probe({ dry }: { dry: boolean }) {
  const x = 150;
  const y = 184;
  const a = dry ? -58 : 6; // the needle: left is dry, right is wet
  return (
    <g>
      <path d={`M${x},${y + 8} V236`} fill="none" stroke="#8a8f94" strokeWidth={2.4} />
      <path d={`M${x},${y + 8} V236`} fill="none" stroke="#c9ced2" strokeWidth={1} />
      <circle cx={x} cy={y} r={10} fill="#3f5b6b" />
      <circle cx={x} cy={y} r={8} fill="#fbf8ee" strokeWidth={0.8} />
      <path d={`M${x - 7},${y + 1} A7,7 0 0 1 ${x - 3},${y - 6}`} fill="none" stroke="#e07b4c" strokeWidth={2} />
      <path d={`M${x - 3},${y - 6} A7,7 0 0 1 ${x + 3},${y - 6}`} fill="none" stroke="#6cb04a" strokeWidth={2} />
      <path d={`M${x + 3},${y - 6} A7,7 0 0 1 ${x + 7},${y + 1}`} fill="none" stroke="#4aa0d0" strokeWidth={2} />
      <g transform={`rotate(${a} ${x} ${y})`}>
        <path d={`M${x},${y + 1} L${x},${y - 6}`} fill="none" stroke={INK} strokeWidth={1.1} />
      </g>
      <circle cx={x} cy={y} r={1.3} fill={INK} stroke="none" />
      {dry && <path d={`M${x - 14},${GROUND - 3} l5,-3 l3,3 l4,-2 M${x + 6},${GROUND - 2} l4,-3 l4,2`} fill="none" stroke="#6e4a2e" strokeWidth={1} />}
    </g>
  );
}

/** A delta trap on a stake: a white tent with a sticky card and a lure; moths stuck on it when they are flying. Or
    (`card`) a yellow sticky card, for small flies. */
function Trap({ moths, card }: { moths: boolean; card?: boolean }) {
  if (card)
    return (
      <g transform="translate(0 -12)">
        <path d="M440,222 V150" fill="none" stroke="#8a6440" strokeWidth={2.6} />
        <rect x={428} y={148} width={24} height={30} rx={1.5} fill="#f3d84a" strokeWidth={1} />
        <g fill="#2f2f2f" stroke="none">
          {(moths
            ? [
                [432, 154],
                [437, 160],
                [444, 153],
                [448, 163],
                [433, 168],
                [441, 171],
                [446, 158],
                [436, 174],
                [449, 172],
              ]
            : [[444, 166]]
          ).map(([x, y]) => (
            <ellipse key={`${x}-${y}`} cx={x} cy={y} rx={1} ry={0.7} />
          ))}
        </g>
      </g>
    );
  return (
    <g transform="translate(0 -12)">
      <path d="M440,222 V150" fill="none" stroke="#8a6440" strokeWidth={2.6} />
      <path d="M422,172 L440,150 L458,172 Z" fill="#fbf8ee" />
      <path d="M426,172 L454,172 L452,176 L428,176 Z" fill="#f3d35a" strokeWidth={0.9} />
      <circle cx={440} cy={165} r={2} fill="#e07b4c" strokeWidth={0.6} />
      {moths ? (
        <g fill="#8a7458" strokeWidth={0.5}>
          {[
            [430, 174],
            [436, 173.6],
            [446, 174],
            [451, 173.8],
            [433, 168],
            [447, 168],
          ].map(([x, y]) => (
            <path key={`${x}-${y}`} d={`M${x},${y} l-2.4,-1.6 l0.4,2.6 Z M${x},${y} l2.4,-1.6 l-0.4,2.6 Z`} />
          ))}
        </g>
      ) : (
        <path d="M447,174 l-2,-1.2 l0.3,2 Z M447,174 l2,-1.2 l-0.3,2 Z" fill="#8a7458" strokeWidth={0.5} />
      )}
    </g>
  );
}

/** Roots in the cut-away soil, for a picture that stops at the soil: a taproot and its side roots, `k` times full
    size; a bean's with the small pink nodules that fix nitrogen. */
function Roots({ k, nodules }: { k: number; nodules: boolean }) {
  const d = 'M250,215 C240,220 228,225 213,236 M250,217 C262,222 275,229 289,238 M249,228 C240,236 232,244 223,257 M250,232 C258,240 266,247 277,258 M249,246 C244,252 240,258 238,266';
  const fine = 'M232,226 l-4,7 M222,231 l-7,-1 M270,227 l3,7 M281,233 l7,-2 M236,241 l-7,2 M228,251 l-6,4 M262,243 l6,2 M272,253 l7,1 M244,256 l-5,5';
  return (
    <g transform={`translate(250 ${FOOT}) scale(${k}) translate(-250 ${-FOOT})`} fill="none">
      <path d="M250,210 C249,226 251,240 248,266" stroke="#6e4a2e" strokeWidth={3.6} opacity={0.45} />
      <path d={d} stroke="#6e4a2e" strokeWidth={2.6} opacity={0.45} />
      <path d="M250,210 C249,226 251,240 248,266" stroke="#efe2c4" strokeWidth={2.4} />
      <path d={d} stroke="#efe2c4" strokeWidth={1.5} />
      <path d={fine} stroke="#e6d6b2" strokeWidth={0.8} />
      {nodules && (
        <g fill="#e79a9a" strokeWidth={0.6}>
          {[
            [226, 231],
            [240, 222],
            [268, 226],
            [281, 234],
            [236, 248],
            [262, 244],
            [250, 238],
            [229, 252],
          ].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={1.9} />
          ))}
        </g>
      )}
    </g>
  );
}

/** A tomato's ties to its stake: loose loops in a figure of eight; one cutting into the stem when `tight`. */
function Ties({ stake, above, tight }: { stake: { x: number; y: number }; above: number; tight: boolean }) {
  const ys = [stake.y, stake.y - above * 0.32].filter(y => y > FOOT - above * 0.78);
  return (
    <g fill="none">
      {ys.map((y, i) =>
        tight && i === 0 ? (
          <g key={y}>
            <path d={`M247,${y} L262,${y}`} stroke="#d9c27a" strokeWidth={2} />
            <path d={`M247.5,${y - 2.4} q2.5,2.4 0,4.8 M252.5,${y - 2.4} q-2.5,2.4 0,4.8`} stroke="#6b3d1e" strokeWidth={1.2} />
          </g>
        ) : (
          <path key={y} d={`M262,${y} C258,${y - 3} 250,${y - 3} 248,${y} C250,${y + 3} 258,${y + 3} 262,${y}`} stroke="#efe6c8" strokeWidth={1.4} />
        ),
      )}
    </g>
  );
}

type At = (id: string, dx?: number, dy?: number) => { x: number; y: number } | null;

/** Insects packed on a leaf: little ovals round (0, 0). */
const Dots = ({ fill, n = 8, r = 1.3 }: { fill: string; n?: number; r?: number }) => (
  <g fill={fill} stroke="none">
    {[
      [-3, -4],
      [0, -1],
      [3, -3],
      [-1, 3],
      [4, 2],
      [-5, 1],
      [1, 5],
      [6, -1],
      [-6, -3],
      [2, -6],
    ]
      .slice(0, n)
      .map(([x, y]) => (
        <ellipse key={`${x}-${y}`} cx={x} cy={y} rx={r} ry={r * 0.7} />
      ))}
  </g>
);

/** A mark drawn at a part of the plant; `clip` keeps it on the plant's own leaves. */
function Mark({ p, clip, children }: { p: { x: number; y: number } | null; clip?: string; children: ReactNode }) {
  if (!p) return null;
  const g = <g transform={`translate(${p.x} ${p.y})`}>{children}</g>;
  return clip ? <g mask={clip}>{g}</g> : g;
}

/** The beans', tomatoes', cabbage's and spinach's early signs, each where a field check finds it on the plant. */
function CropMarks({ e, at, mask }: { e: Set<string>; at: At; mask: string }) {
  return (
    <g>
      {/* ---- beans ---- */}
      {e.has('beanAphids') && (
        <Mark p={at('young', 0, 4)} clip={mask}>
          <Dots fill="#26301f" />
        </Mark>
      )}
      {e.has('rust') && (
        <Mark p={at('leaves')} clip={mask}>
          <g fill="#c4672a" stroke="#8a3f14" strokeWidth={0.4}>
            {[
              [-4, -3],
              [2, -5],
              [5, 1],
              [-1, 2],
              [-6, 3],
              [3, 5],
              [-2, -7],
            ].map(([x, y]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r={1.2} />
            ))}
          </g>
        </Mark>
      )}
      {e.has('flowerDrop') && (
        <Mark p={at('flowers')}>
          {/* bare flower stalks where the flowers fell */}
          <path d="M-4,-2 l-3,-5 M4,-6 l3,-5 M2,6 l4,-4" fill="none" stroke="#4b8a33" strokeWidth={1} />
        </Mark>
      )}
      {e.has('podBorer') && (
        <Mark p={at('pods', 2, 6)}>
          <circle cx={0} cy={0} r={1.8} fill="#3a2414" strokeWidth={0.6} />
          <g fill="#d8c08a" stroke="none">
            <circle cx={2} cy={4} r={0.9} />
            <circle cx={-1} cy={5} r={0.8} />
          </g>
        </Mark>
      )}
      {e.has('beanFly') && (
        <Mark p={at('stem', 0, 8)}>
          {/* the stem swollen, brown and split just above the soil */}
          <ellipse cx={0} cy={0} rx={3.6} ry={6.4} fill="#b07a48" strokeWidth={0.8} />
          <path d="M-1,-4 l2,3.5 l-1.4,3 M1,2 l-0.6,3" fill="none" stroke="#5a3a20" strokeWidth={0.8} />
        </Mark>
      )}

      {/* ---- tomatoes ---- */}
      {e.has('mines') && (
        <Mark p={at('leaves', -4, -4)} clip={mask}>
          <path d="M-9,-2 c3,-3 6,2 9,-1 c3,-3 5,1 8,-1 M-4,5 c2,2 5,-1 7,1 c2,1 3,-1 5,0" fill="none" stroke="#eef2c0" strokeWidth={1.8} />
          <circle cx={7} cy={-2} r={0.7} fill="#4a3a2a" stroke="none" />
        </Mark>
      )}
      {e.has('blight') && (
        <Mark p={at('leaves', 6, 12)} clip={mask}>
          <g fill="#7a5a2c" stroke="#e0c98a" strokeWidth={0.7}>
            <circle cx={-4} cy={0} r={3} />
            <circle cx={4} cy={4} r={2.4} />
            <circle cx={2} cy={-5} r={2} />
          </g>
          <g fill="none" stroke="#4a3418" strokeWidth={0.5}>
            <circle cx={-4} cy={0} r={1.6} />
            <circle cx={4} cy={4} r={1.2} />
          </g>
        </Mark>
      )}
      {e.has('whitefly') && (
        <Mark p={at('under')}>
          <g fill="#fbfbf6" stroke="#b9bcb4" strokeWidth={0.3}>
            {[
              [-6, -6],
              [2, -10],
              [8, -3],
              [-2, 2],
              [6, 6],
              [-9, 4],
            ].map(([x, y]) => (
              <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
                {/* a tiny white moth-like fly, its wings folded in a tent */}
                <path d="M0,-0.8 L-1.6,1.4 L0,0.9 L1.6,1.4 Z" />
              </g>
            ))}
          </g>
        </Mark>
      )}
      {e.has('ber') && (
        <Mark p={at('fruit', 0, 6)}>
          <ellipse cx={0} cy={0} rx={4} ry={2.4} fill="#3a2a1a" stroke="none" opacity={0.9} />
        </Mark>
      )}
      {e.has('suckers') && (
        <Mark p={at('stem', 0, -14)}>
          {/* a side shoot coming out of the leaf joint */}
          <path d="M0,0 C4,-3 7,-7 8,-12" fill="none" stroke="#3f7f2a" strokeWidth={1.6} />
          <path d="M8,-12 c3,-2 6,-1 6,2 c-3,1 -5,0 -6,-2 Z M7,-9 c-3,-1 -5,1 -5,3 c3,0 4,-1 5,-3 Z" fill="#7cc35a" strokeWidth={0.6} />
        </Mark>
      )}

      {/* ---- cabbage ---- */}
      {e.has('cabHoles') && (
        <Mark p={at('head')} clip={mask}>
          <g fill="#f2e4c7" stroke="#6f8a3a" strokeWidth={0.4}>
            <path d="M-8,-4 l2.4,-1.2 l1.2,2 l-2.2,1.4 Z" />
            <path d="M4,-7 l2.4,-0.4 l0.6,2.2 l-2.4,0.6 Z" />
            <path d="M6,2 l2,0.2 l0.2,2 l-2.2,0.2 Z" />
            <path d="M-3,5 l1.8,-0.6 l0.8,1.8 l-1.8,0.8 Z" />
            <circle cx={-1} cy={-1} r={1} />
          </g>
          <path d="M1,1 C3,0 5,0 7,1" fill="none" stroke="#9ccf5a" strokeWidth={1.8} />
        </Mark>
      )}
      {e.has('headSplit') && (
        <Mark p={at('head', 4, -4)}>
          {/* the head burst open along one side: a split showing the pale leaves inside */}
          <path d="M-13,0 L-8,-2.4 L-4,0.6 L1,-2.6 L5,-0.4 L9,-2.2 L13,-0.6 L9,1.6 L5,1 L1,2.6 L-4,1.8 L-8,1.4 Z" fill="#eef8d0" stroke="#3f5e1c" strokeWidth={0.9} />
          <path d="M-8,-0.4 L-4,0.6 L1,-0.4 L5,0.4 L9,-0.4" fill="none" stroke="#c9dc96" strokeWidth={0.6} />
        </Mark>
      )}
      {e.has('cabRot') && (
        <Mark p={at('wrapper')} clip={mask}>
          {/* a yellow wedge in from the leaf edge, its veins gone black */}
          <path d="M-13,-9 C-7,-6 -2,-3 3,0 C-2,3 -7,6 -13,9 C-15,3 -15,-3 -13,-9 Z" fill="#e3cf4a" stroke="none" opacity={0.8} />
          <path d="M-12,-4 C-8,-2 -4,-1 1,0 M-12,4 C-8,2 -4,1 1,0 M-9,-7 C-7,-4 -5,-2 -4,-1 M-9,7 C-7,4 -5,2 -4,1" fill="none" stroke="#2f2a1a" strokeWidth={0.7} />
        </Mark>
      )}
      {e.has('cabAphids') && (
        <Mark p={at('under')} clip={mask}>
          <ellipse cx={0} cy={0} rx={9} ry={7} fill="#e6ecef" stroke="none" opacity={0.35} />
          <Dots fill="#8e9aa0" n={10} r={1.4} />
        </Mark>
      )}
      {e.has('cabCutworm') && (
        <Mark p={at('stem', 0, 2)}>
          <path d="M-2,0 l2.2,-1.6 l0.4,3.2 Z" fill="#4a3a2a" stroke="none" />
        </Mark>
      )}

      {/* ---- spinach ---- */}
      {e.has('spinAphids') && (
        <Mark p={at('young', 0, 6)} clip={mask}>
          <Dots fill="#7fb24a" r={1.4} />
        </Mark>
      )}
      {e.has('bolt') && (
        <Mark p={at('young', 0, 4)}>
          {/* a flower stalk pushing up out of the middle */}
          <path d="M0,0 C1,-14 -1,-28 1,-44" fill="none" stroke={INK} strokeWidth={3.2} />
          <path d="M0,0 C1,-14 -1,-28 1,-44" fill="none" stroke="#7cbf4a" strokeWidth={1.8} />
          <g fill="#c9d96a" strokeWidth={0.6}>
            <circle cx={1} cy={-45} r={2.2} />
            <circle cx={-2} cy={-36} r={1.8} />
            <circle cx={3} cy={-30} r={1.8} />
            <circle cx={-1} cy={-22} r={1.6} />
          </g>
        </Mark>
      )}
      {e.has('leafMiner') && (
        <Mark p={at('leaves')} clip={mask}>
          <g fill="#e8ecc0" stroke="none" opacity={0.9}>
            <path d="M-8,-4 C-5,-8 0,-6 1,-3 C2,0 -3,2 -6,1 Z" />
            <path d="M3,3 C6,1 9,3 8,6 C7,8 3,8 3,5 Z" />
          </g>
          <circle cx={-3} cy={-3} r={0.7} fill="#7a6a40" stroke="none" />
        </Mark>
      )}
      {e.has('mildew') && (
        <Mark p={at('under')} clip={mask}>
          <ellipse cx={0} cy={0} rx={10} ry={7} fill="#e8d24a" stroke="none" opacity={0.6} />
          <g fill="#9a8fae" stroke="none" opacity={0.85}>
            {[
              [-4, -2],
              [0, 1],
              [3, -3],
              [5, 2],
              [-2, 3],
              [-6, 1],
              [2, 4],
            ].map(([x, y]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r={1.6} />
            ))}
          </g>
        </Mark>
      )}
      {e.has('crownRot') && (
        <Mark p={at('stalks', 0, 14)} clip={mask}>
          <ellipse cx={0} cy={0} rx={12} ry={6} fill="#5a3a20" stroke="none" opacity={0.75} />
        </Mark>
      )}

      {/* ---- yam ---- */}
      {e.has('yamMosaic') && (
        <Mark p={at('tip', 0, 8)} clip={mask}>
          <g fill="#e3e88a" stroke="none" opacity={0.85}>
            <ellipse cx={-4} cy={-2} rx={3.4} ry={2.2} />
            <ellipse cx={3} cy={2} rx={2.8} ry={1.8} />
            <ellipse cx={-1} cy={6} rx={2.4} ry={1.6} />
          </g>
        </Mark>
      )}
      {e.has('anthracnose') && (
        <Mark p={at('leaves')} clip={mask}>
          <g stroke="none">
            {[
              [-4, -3, 3.4],
              [3, 2, 2.8],
              [-2, 5, 2.2],
            ].map(([x, y, r]) => (
              <g key={`${x}-${y}`}>
                <circle cx={x} cy={y} r={r + 1.6} fill="#e8d24a" opacity={0.7} />
                <circle cx={x} cy={y} r={r} fill="#3a2a1a" />
              </g>
            ))}
          </g>
        </Mark>
      )}
      {e.has('yamAphids') && (
        <Mark p={at('under')} clip={mask}>
          <Dots fill="#2c2a20" />
        </Mark>
      )}
      {e.has('vineDown') && (
        <Mark p={at('vine', -6, 10)}>
          {/* a length of vine slipped off the stake, lying across the mound */}
          <path d="M0,0 C-10,4 -22,6 -34,4" fill="none" stroke={INK} strokeWidth={3.2} />
          <path d="M0,0 C-10,4 -22,6 -34,4" fill="none" stroke="#4f7f2a" strokeWidth={1.8} />
          <path d="M-18,5 c-3,-6 -10,-5 -9,1 c1,4 6,6 9,-1 Z" fill="#3e8f3a" strokeWidth={0.8} />
        </Mark>
      )}
      {e.has('yamBeetle') && (
        <Mark p={at('base')}>
          <g stroke="none">
            <circle cx={-3} cy={-4} r={1.6} fill="#2a1a10" />
            <circle cx={3} cy={2} r={1.4} fill="#2a1a10" />
            <circle cx={-1} cy={7} r={1.2} fill="#2a1a10" />
            <ellipse cx={4.5} cy={-5} rx={2.6} ry={1.7} fill="#141414" />
            <ellipse cx={4} cy={-5.6} rx={0.9} ry={0.5} fill="#8a8a8a" />
          </g>
        </Mark>
      )}
    </g>
  );
}
