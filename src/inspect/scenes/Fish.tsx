import { INK } from '../../art/anime';
import { SB } from '../../art/storybook';

/* The fish pond, drawn on the 480 × 270 scene: a Nile tilapia netted and held up close in the water (mouth, eyes, the
   red gills under their cover, the spiny back fin, the scales and the striped tail), its school below, the Secchi
   disc on its rope, the floating feed ring, the screened inlet pipe and the grassy bank. Early signs (src/inspect/
   earlyFarm.ts FISH_EARLY) are drawn where a check finds them; `r` holds the red ones (src/inspect/urgent.ts: fish
   gasping at the surface, a feed missed; or the signs of a fish problem, src/livestock/exam.ts FINDINGS: a bulging
   eye, cotton tufts, a spinning fish, a dead one floating, a scummy bloom, a dropped water line). An early sign's
   mark drawn red is the same picture: a cloudy eye, pale gills, a leaking bank. */

const SW = 1.3;
const BODY = '#8f9c84';
const BACK = '#6f7d66';
const BELLY = '#e3e2cc';
const FIN = '#9aa38a';
const FIN_EDGE = '#c9785a';

/** A small tilapia of the school, facing left, its nose at (x, y). */
function Small({ x, y, s = 1, flip = false }: { x: number; y: number; s?: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} strokeWidth={0.9}>
      <path d="M0,0 C6,-8 24,-9 32,-3 L42,-9 L40,0 L42,9 L32,3 C24,9 6,8 0,0 Z" fill={BODY} />
      <circle cx={6} cy={-1.5} r={1.4} fill={INK} stroke="none" />
    </g>
  );
}

export function FishScene({ uid, e: early, r }: { uid: string; e: Set<string>; r: Set<string> }) {
  // a sign is drawn the same whether a check found it early or a problem shows it
  const e = { has: (k: string) => early.has(k) || r.has(k) };
  const clear = e.has('clearWater');
  const scum = r.has('scum');
  const dark = r.has('darkSkin');
  return (
    <g stroke={INK} strokeWidth={SW} strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <linearGradient id={`${uid}-pond`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={scum ? '#5d7a3c' : clear ? '#bfe6df' : '#8fcdb6'} />
          <stop offset="1" stopColor={scum ? '#5b5a2e' : clear ? '#8fcfc4' : '#4f9a7f'} />
        </linearGradient>
      </defs>
      {/* the water, and the bank along the top */}
      <rect x={-400} y={40} width={1280} height={480} fill={`url(#${uid}-pond)`} stroke="none" />
      <path d="M-400,-300 H880 V36 C420,46 380,30 300,40 C220,48 120,34 -400,42 Z" fill={SB.grass} />
      <path d="M-400,42 C120,34 220,48 300,40 C380,30 420,46 880,36" fill="none" />
      <path d="M380,30 C410,20 450,12 520,14 L520,40 C470,38 420,38 380,30 Z" fill={SB.grassDark} strokeWidth={1} />
      {[20, 110, 200, 340, 430].map(x => (
        <path key={x} d={`M${x},34 l3,-8 M${x + 5},34 l1,-9 M${x + 10},35 l-2,-7`} fill="none" stroke={SB.leaf} strokeWidth={1} />
      ))}
      {e.has('bankLeak') && (
        <g>
          <path d="M146,30 C154,24 172,26 176,34 C168,40 152,40 146,30 Z" fill="#6e5a3a" strokeWidth={0.9} />
          <path d="M158,38 l-1,6 M166,38 l1,7" fill="none" stroke="#4f8db0" strokeWidth={1.4} />
        </g>
      )}
      {r.has('lowLevel') && (
        <g>
          {/* the water line dropped: a band of bare, wet bank above it */}
          <path d="M-400,42 C120,34 220,48 300,40 C380,30 420,46 880,36 L880,50 C420,60 380,44 300,54 C220,62 120,48 -400,56 Z" fill="#8a7350" strokeWidth={0.9} />
          <path d="M20,50 l6,-4 M90,52 l5,-5 M260,54 l6,-5 M420,48 l5,-4" fill="none" stroke="#6e5a3a" strokeWidth={0.9} />
        </g>
      )}
      {scum && (
        <g fill="#7f8f3a" stroke="#56602a" strokeWidth={0.7} opacity={0.9}>
          <path d="M20,120 c14,-6 30,-2 40,4 c-8,8 -30,10 -40,-4 Z" />
          <path d="M96,200 c18,-8 40,-4 52,4 c-12,10 -40,10 -52,-4 Z" />
          <path d="M14,236 c12,-6 28,-4 36,2 c-8,8 -26,8 -36,-2 Z" />
          <path d="M300,232 c14,-6 30,-2 40,4 c-8,8 -30,10 -40,-4 Z" />
        </g>
      )}
      {r.has('deadFloat') && (
        <g transform="translate(300 50) rotate(4)">
          {/* a dead fish floating belly up at the edge */}
          <path d="M0,0 C8,-7 34,-7 44,-1 L54,-7 L54,6 L44,1 C34,7 8,7 0,0 Z" fill={BELLY} strokeWidth={1} />
          <path d="M12,-4 l-2,-6 M22,-5 l0,-6 M32,-4 l2,-6" fill="none" stroke={FIN} strokeWidth={1.2} />
          <path d="M5,-2 l3,3 M8,-2 l-3,3" fill="none" strokeWidth={0.9} />
        </g>
      )}
      {/* light on the water */}
      <path d="M150,62 h46 M220,74 h30 M330,90 h40 M60,120 h24" fill="none" stroke="#d4efe6" strokeWidth={1.6} opacity={0.8} />

      {/* the inlet pipe with its mesh screen */}
      <path d="M-20,58 L36,74" fill="none" stroke="#9aa3a8" strokeWidth={9} />
      <path d="M-20,58 L36,74" fill="none" />
      <rect x={34} y={66} width={16} height={22} rx={2} fill="#dfe6e8" />
      <path d="M38,66 v22 M42,66 v22 M46,66 v22 M34,72 h16 M34,78 h16 M34,84 h16" fill="none" stroke="#8a969c" strokeWidth={0.7} />
      {e.has('screenHole') && <path d="M40,72 c4,-3 8,2 6,6 c-3,4 -8,1 -6,-6 Z" fill={SB.water} strokeWidth={0.9} />}
      <path d="M52,86 c2,6 -2,10 0,16" fill="none" stroke="#d9f1ea" strokeWidth={1.4} />
      {r.has('crowdInlet') && (
        <g>
          {/* the fish packed where the fresh water comes in */}
          <Small x={58} y={100} s={0.8} flip />
          <Small x={64} y={112} s={0.75} flip />
          <Small x={54} y={122} s={0.7} flip />
          <Small x={74} y={96} s={0.65} flip />
        </g>
      )}

      {/* the Secchi disc on its rope */}
      <path d="M70,30 L70,206" fill="none" stroke="#7a5a3c" strokeWidth={1.2} />
      <ellipse cx={70} cy={210} rx={18} ry={6} fill={SB.white} />
      <path d="M52,210 A18,6 0 0 1 70,204 L70,210 Z M88,210 A18,6 0 0 1 70,216 L70,210 Z" fill="#2c2c2c" strokeWidth={0.8} />
      {!clear && <ellipse cx={70} cy={210} rx={20} ry={8} fill="#4f9a7f" stroke="none" opacity={0.45} />}

      {/* the floating feed ring */}
      <path d="M342,62 h60 v20 h-60 Z" fill="none" stroke={SB.woodLight} strokeWidth={4} />
      <path d="M342,62 h60 v20 h-60 Z" fill="none" />
      <g fill="#b07a3e" stroke="none">
        {(e.has('leftFeed') ? [346, 352, 358, 364, 370, 376, 382, 388, 394, 398, 354, 368, 380, 392] : [360, 378]).map((x, i) => (
          <circle key={i} cx={x} cy={66 + ((i * 7) % 13)} r={1.8} />
        ))}
      </g>
      {r.has('hungry') && (
        <g>
          {[350, 368, 386].map(x => (
            <g key={x}>
              <ellipse cx={x} cy={86} rx={6} ry={4} fill={BODY} />
              <ellipse cx={x} cy={84} rx={2.4} ry={1.8} fill={INK} stroke="none" />
            </g>
          ))}
        </g>
      )}

      {/* the surface: calm, or fish gulping air at dawn */}
      {r.has('gasp') ? (
        <g>
          {[222, 248, 274].map((x, i) => (
            <g key={x}>
              <ellipse cx={x} cy={46} rx={9} ry={3.5} fill="none" stroke="#e8f7f1" strokeWidth={1.2} />
              <ellipse cx={x} cy={48 + i} rx={5} ry={4} fill={BODY} />
              <ellipse cx={x} cy={46 + i} rx={2.2} ry={1.8} fill={INK} stroke="none" />
              <circle cx={x + 7} cy={40} r={1.6} fill="#e8f7f1" strokeWidth={0.6} />
            </g>
          ))}
        </g>
      ) : (
        <path d="M234,48 c6,-3 12,-3 18,0 M254,52 c6,-3 12,-3 18,0" fill="none" stroke="#e8f7f1" strokeWidth={1.2} />
      )}

      {r.has('spin') && (
        <g>
          {/* one fish swimming in a tight circle, near the top */}
          <path d="M392,190 a22,12 0 1 1 1,0" fill="none" stroke="#e8f7f1" strokeWidth={1.3} strokeDasharray="4 3" />
          <path d="M392,190 l-6,-4 M392,190 l-6,4" fill="none" stroke="#e8f7f1" strokeWidth={1.3} />
          <g transform="rotate(-35 414 178)">
            <Small x={404} y={178} s={0.7} />
          </g>
        </g>
      )}
      {r.has('rub') && (
        <g>
          {/* a fish flashing its side on the bottom */}
          <g transform="rotate(70 440 250)">
            <Small x={430} y={250} s={0.8} />
          </g>
          <path d="M424,262 q8,-4 16,0 M448,262 q6,-3 12,0" fill="none" stroke="#d9f1ea" strokeWidth={1.1} />
        </g>
      )}
      {/* the school, swimming together below */}
      <Small x={360} y={222} />
      <Small x={396} y={236} s={0.9} />
      <Small x={410} y={212} s={0.8} />
      <Small x={436} y={232} s={1.05} />
      <Small x={448} y={210} s={0.75} />

      {/* the fish up close: a Nile tilapia, head to the left */}
      <g>
        {/* the spiny back fin and the soft one behind it */}
        <path d="M168,106 L176,84 L190,92 L202,80 L216,90 L230,78 L244,88 L258,76 L272,86 L286,76 L298,88 L312,82 L326,100 L334,118 L300,112 L240,106 Z" fill={FIN} />
        <path d="M176,84 L180,104 M202,80 L204,102 M230,78 L230,100 M258,76 L256,100 M286,76 L282,102 M312,82 L306,108" fill="none" stroke={BACK} strokeWidth={0.8} />
        <path d="M176,84 L190,92 L202,80 L216,90 L230,78 L244,88 L258,76 L272,86 L286,76 L298,88 L312,82" fill="none" stroke={FIN_EDGE} strokeWidth={1.6} />
        {e.has('finTufts') && (
          <g fill="#fbfbf6" strokeWidth={0.6}>
            <path d="M222,86 c5,-6 12,-2 9,4 c5,2 0,9 -5,5 c-5,3 -9,-5 -4,-9 Z" />
            <path d="M266,80 c5,-5 11,-1 8,4 c4,3 -1,8 -5,5 c-4,2 -8,-5 -3,-9 Z" />
            <path d="M304,90 c4,-4 9,0 6,4 c3,3 -2,6 -5,3 c-3,1 -5,-4 -1,-7 Z" />
          </g>
        )}
        {/* the fins underneath */}
        <path d="M232,190 C240,212 262,214 270,196 Z" fill={FIN} />
        <path d="M286,186 C296,206 318,208 324,184 Z" fill={FIN} />
        {/* the tail, striped */}
        <path d="M332,132 C346,124 372,108 394,112 C386,130 386,166 394,184 C372,188 346,172 332,164 Z" fill={FIN} />
        <path d="M352,122 L356,174 M366,116 L370,180 M380,112 L382,184" fill="none" stroke={BACK} strokeWidth={1} />
        <path d="M394,112 C386,130 386,166 394,184" fill="none" stroke={FIN_EDGE} strokeWidth={1.8} />
        {e.has('fungus') && (
          <g fill="#fbfbf6" strokeWidth={0.6}>
            <path d="M384,132 c6,-4 12,0 8,5 c4,3 -2,8 -6,4 c-5,2 -8,-6 -2,-9 Z" />
            <path d="M382,160 c6,-3 11,2 6,6 c2,4 -5,6 -7,2 c-4,0 -4,-7 1,-8 Z" />
          </g>
        )}
        {/* the body */}
        <path d="M110,150 C118,124 150,104 196,100 C250,96 304,108 336,130 L338,166 C304,190 250,200 196,198 C150,196 118,178 110,150 Z" fill={dark ? '#4d5646' : BODY} />
        <path d="M120,162 C150,186 210,200 270,192 C300,188 320,178 336,166 C300,184 250,194 196,190 C160,188 132,178 120,162 Z" fill={BELLY} stroke="none" />
        <path d="M120,138 C150,114 200,104 250,106 C290,108 320,118 336,130 C300,116 260,110 220,112 C180,114 146,124 120,138 Z" fill={BACK} stroke="none" opacity={0.7} />
        {/* faint bars and the scale pattern */}
        <path d="M224,104 C220,140 222,170 228,196 M256,104 C252,140 254,170 258,194 M288,110 C284,140 286,168 290,186 M316,120 C313,140 314,160 318,176" fill="none" stroke={BACK} strokeWidth={1} opacity={0.55} />
        <g fill="none" stroke="#7b876f" strokeWidth={0.7} opacity={0.8}>
          {[0, 1, 2, 3, 4, 5].map(i => (
            <path key={i} d={`M${214 + i * 20},132 c4,4 8,4 12,0 M${206 + i * 20},150 c4,4 8,4 12,0 M${214 + i * 20},168 c4,4 8,4 12,0`} />
          ))}
        </g>
        <path d="M110,150 C118,124 150,104 196,100 C250,96 304,108 336,130 L338,166 C304,190 250,200 196,198 C150,196 118,178 110,150 Z" fill="none" />
        {e.has('redSpots') && (
          <g fill="#d2493a" stroke="none">
            <ellipse cx={252} cy={146} rx={5} ry={3.5} />
            <ellipse cx={274} cy={160} rx={4} ry={3} />
            <ellipse cx={240} cy={164} rx={3.2} ry={2.4} />
          </g>
        )}
        {/* the gill cover and the gills under it */}
        <path d="M184,118 C196,134 196,166 182,182" fill="none" />
        <path d="M186,124 C194,138 194,160 186,174 C180,160 180,138 186,124 Z" fill={e.has('paleGills') ? '#efb4aa' : '#c8453a'} strokeWidth={0.9} />
        <path d="M187,132 l3,0 M187,140 l4,0 M187,148 l4,0 M187,156 l4,0 M187,164 l3,0" fill="none" stroke={e.has('paleGills') ? '#d48e84' : '#8f2a22'} strokeWidth={0.7} />
        {/* the pectoral fin */}
        <path d="M200,156 C214,150 230,156 236,170 C222,174 208,170 200,156 Z" fill={FIN} />
        {/* the eye */}
        {r.has('popEye') ? (
          <g>
            {/* bulging out of its socket, milky */}
            <circle cx={150} cy={131} r={13} fill="#f3e6b4" />
            <circle cx={150} cy={131} r={9} fill="#e8ecec" strokeWidth={0.8} />
            <path d="M144,127 c3,-3 8,-3 11,0" fill="none" stroke="#c9d2d2" strokeWidth={1.2} />
          </g>
        ) : (
          <>
            <circle cx={151} cy={132} r={9} fill="#f3e6b4" />
            <circle cx={151} cy={132} r={5.5} fill={e.has('cloudyEye') ? '#e8ecec' : INK} strokeWidth={e.has('cloudyEye') ? 0.8 : 0} />
            {!e.has('cloudyEye') && <circle cx={149} cy={130} r={1.6} fill="#fff" stroke="none" />}
          </>
        )}
        {/* the mouth */}
        <path d="M110,150 C114,148 120,148 124,152" fill="none" />
        <path d="M112,154 c3,1 6,1 8,0" fill="none" strokeWidth={0.9} />
        {/* the slime's shine */}
        <path d="M200,112 C230,108 266,110 296,118" fill="none" stroke="#e6eee0" strokeWidth={1.4} opacity={0.8} />
      </g>
    </g>
  );
}
