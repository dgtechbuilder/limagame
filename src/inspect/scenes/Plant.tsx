import type { CSSProperties } from 'react';
import { INK } from '../../art/anime';
import { FOOT, ROW, STAGE_PIC, picBox, spotAt, type MaizeStage } from '../maize';
import { MAIZE_ART } from '../maizeArt';

/* A maize plant up close, drawn like the cow in her pen (src/livestock/ExamScene.tsx): Dean's pictures of maize
   growing (src/inspect/maize.ts), the plant at today's stage of the season, its white cut away, standing in its row on
   the 480 × 270 scene. The ground in front is cut away so the roots show in the soil. Round it is what a field check
   looks at besides the plant: the soil-moisture probe, the drip line and its emitter, the mulch, the weeds, the
   pheromone trap on its stake and the next plants in the row. Early signs (src/inspect/earlyFarm.ts PLANT_EARLY) are
   drawn over the picture at the part they show on; `r` holds the red ones (a dry spell). */

const SW = 1.3;
/** the ground: the field's surface from SURFACE back, the cut soil face from GROUND down */
const SURFACE = 186;
const GROUND = FOOT + 2;

const SOIL = '#93603b';
const SOIL_DARK = '#7a4c2c';
const SOIL_TOP = '#c9b07c';

/** A plant at a stage, its foot at (x, foot), `k` times its close-up size; `clip` hides its roots under the field. */
function Pic({ stage, x, foot, k = 1, clip, flip, style }: { stage: MaizeStage; x: number; foot: number; k?: number; clip?: string; flip?: boolean; style?: CSSProperties }) {
  const b = picBox(stage, x, foot, k);
  return (
    <g clipPath={clip ? `url(#${clip})` : undefined}>
      <image href={MAIZE_ART[stage]} x={b.x} y={b.y} width={b.w} height={b.h} preserveAspectRatio="none" transform={flip ? `translate(${2 * x} 0) scale(-1 1)` : undefined} style={style} />
    </g>
  );
}

export function PlantScene({ uid, e, r, stage = 'fill' }: { uid: string; e: Set<string>; r: Set<string>; stage?: MaizeStage }) {
  const dry = r.has('dry');
  const roll = (dry || e.has('leafRoll')) && stage !== 'dry';
  const lean = e.has('lodging');
  const at = (id: string, dx = 0, dy = 0) => {
    const p = spotAt(stage, id);
    return p ? { x: p.x + dx, y: p.y + dy } : null;
  };
  const tassel = at('tassel');
  const whorl = at('whorl');
  const under = at('under');
  const lower = at('lower');
  const stem = at('stem');
  const silk = at('silk');
  const cob = at('cob');
  const base = at('base');
  const rowsY = Math.round(ROW.foot - STAGE_PIC[stage].above * ROW.k * 0.55);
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
          <Pic stage={stage} x={250} foot={FOOT} />
        </mask>
        <mask id={`${uid}-row`} style={{ maskType: 'alpha' }}>
          <Pic stage={stage} x={ROW.x} foot={ROW.foot} k={ROW.k} />
        </mask>
        <clipPath id={`${uid}-above`}>
          <rect x={-400} y={-300} width={1280} height={300 + GROUND - 2} />
        </clipPath>
      </defs>

      {/* the sky, and the field behind: rows of maize at the same stage, fading back */}
      <rect x={-400} y={-300} width={1280} height={520} fill={`url(#${uid}-sky)`} stroke="none" />
      {dry && (
        <g stroke="none">
          <circle cx={92} cy={46} r={22} fill="#ffd36b" opacity={0.5} />
          <circle cx={92} cy={46} r={14} fill="#ffc23d" />
        </g>
      )}
      <path d={`M-400,${SURFACE - 16} C-200,${SURFACE - 22} 0,${SURFACE - 18} 240,${SURFACE - 20} C480,${SURFACE - 22} 700,${SURFACE - 16} 880,${SURFACE - 18} L880,${SURFACE + 4} L-400,${SURFACE + 4} Z`} fill={dry ? '#d8c487' : '#cdd29a'} stroke="none" />
      {[-30, 10, 50, 132, 172, 330, 370, 452, 492].map((x, i) => (
        <Pic key={x} stage={stage} x={x} foot={SURFACE - 8 + (i % 2) * 3} k={0.42 + (i % 3) * 0.03} clip={`${uid}-above`} flip={i % 2 === 1} />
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

      {/* the plants either side in the row */}
      <Pic stage={stage} x={96} foot={ROW.foot + 2} k={ROW.k * 0.94} clip={`${uid}-above`} flip />
      <Pic stage={stage} x={ROW.x} foot={ROW.foot} k={ROW.k} clip={`${uid}-above`} />
      {e.has('streak') && (
        <g fill="none" stroke="#f1df63" strokeWidth={1.4} opacity={0.95} mask={`url(#${uid}-row)`}>
          <path d={`M${ROW.x - 18},${rowsY + 6} l7,-2 m3,-1 l6,-2 M${ROW.x - 20},${rowsY + 10} l5,-1 m3,0 l7,-2`} />
          <path d={`M${ROW.x + 6},${rowsY - 4} l6,1 m3,1 l7,2 M${ROW.x + 7},${rowsY + 1} l5,1 m3,1 l6,1`} />
        </g>
      )}

      {/* the drip line along the row, and its emitter by the plant */}
      <path d={`M-400,${GROUND - 4} H880`} fill="none" stroke="#2d2d2d" strokeWidth={2.6} />
      {e.has('dripBlock') ? (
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
      <Probe dry={e.has('dryDeep') || dry} />

      {/* the mulch round the plants, or bare and cracking */}
      {e.has('soilCrack') ? (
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
      {e.has('weedsBase') ? (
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
      <Trap moths={e.has('moths')} />

      {/* the plant, its shadow, and what shows on it */}
      <ellipse cx={252} cy={GROUND - 3} rx={26} ry={3.6} fill="rgba(60,40,30,0.2)" stroke="none" />
      {lean && <path d={`M236,${GROUND - 1} C242,${GROUND + 5} 258,${GROUND + 5} 266,${GROUND - 1}`} fill="#6e4a2e" stroke="none" />}
      <g transform={lean ? `rotate(5 250 ${FOOT})` : undefined}>
        <Pic stage={stage} x={250} foot={FOOT} style={roll ? { filter: 'saturate(0.6) sepia(0.25) brightness(0.97)' } : undefined} />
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
      </g>
      {lean && <path d={`M240,${GROUND - 2} C238,${GROUND - 8} 242,${GROUND - 12} 246,${GROUND - 12} M262,${GROUND - 2} C264,${GROUND - 8} 260,${GROUND - 12} 256,${GROUND - 12}`} fill="none" stroke="#c9b27e" strokeWidth={1.4} />}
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

/** A delta trap on a stake: a white tent with a sticky card and a lure; moths stuck on it when they are flying. */
function Trap({ moths }: { moths: boolean }) {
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
