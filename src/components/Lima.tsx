import { useId, type CSSProperties, type ReactNode } from 'react';
import sprigUrl from '../art/lima-sprig.svg';

/* The Lima UX modal kit (Figma "Lima UX Modal", fileKey tFhiqqXalAtzvEwXEEW4zJ, Dean 2026-12-11), drawn as vectors so
   it stays sharp at every size and on every screen:
   - LimaFrame: the orange rail frame with its parchment and, below it, the wooden tray of slots (the pop-ups' frame,
     replacing the old raster modal-*.webp pictures)
   - the title plank with leaf sprigs (.lima-plank in styles.css, <TitlePlank> here)
   - the gold, green and wood buttons (.gold-btn, .green-btn, .pp-btn / .wood-btn in styles.css)
   - the slots (.lima-slot in styles.css)
   Colours, gradients and shadows are the Figma layers' own values (docs/lima-modal.md). */

export const SPRIG = sprigUrl;

/** Where a frame's parts sit, in the frame's own pixels. */
export interface FrameGeom {
  w: number;
  h: number;
  /** the rail's outer box (the face, without the darker lip under it) */
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  /** rail width: the parchment and the tray start this far inside the outer box */
  rail: number;
  /** where the parchment ends and the slot tray begins (0 for no tray) */
  tray: number;
  /** the slots in the tray: how many, and their top and bottom */
  slots: number;
  slotTop: number;
  slotBottom: number;
  /** the title plank on the top rail: centre x, top, width, height */
  plank: { cx: number; y: number; w: number; h: number };
}

/** The three frames the pop-ups use, laid out like the pictures they replace, so every pop-up's content still fits. */
export const FRAME_GEOM = {
  /** 518 × 346: Shop, Farming Steps, Storage, Value Addition, Select Process, Harvest Info, Main menu */
  shop: { w: 518, h: 346, x0: 26, y0: 39, x1: 492, y1: 311, rail: 12, tray: 222, slots: 8, slotTop: 230, slotBottom: 299, plank: { cx: 259, y: 14, w: 176, h: 31 } },
  /** 647 × 346: Sale of produce, Season results, the starter plant */
  wide: { w: 647, h: 346, x0: 11, y0: 32, x1: 636, y1: 318, rail: 11, tray: 245, slots: 8, slotTop: 253, slotBottom: 307, plank: { cx: 323.5, y: 11, w: 196, h: 31 } },
  /** 616 × 402: Harvest timing, Rewards & Discounts, Farmer training */
  tall: { w: 616, h: 402, x0: 31, y0: 37, x1: 585, y1: 361, rail: 14, tray: 254, slots: 8, slotTop: 263, slotBottom: 345, plank: { cx: 308, y: 10, w: 204, h: 32 } },
} satisfies Record<string, FrameGeom>;

/** A rounded rectangle path with its own top and bottom corner radii. */
function rr(x: number, y: number, w: number, h: number, rt: number, rb: number) {
  return `M${x + rt} ${y}H${x + w - rt}${rt ? `Q${x + w} ${y} ${x + w} ${y + rt}` : ''}V${y + h - rb}${rb ? `Q${x + w} ${y + h} ${x + w - rb} ${y + h}` : ''}H${x + rb}${rb ? `Q${x} ${y + h} ${x} ${y + h - rb}` : ''}V${y + rt}${rt ? `Q${x} ${y} ${x + rt} ${y}` : ''}Z`;
}

/** The frame itself, as one SVG. Content goes over it (ModalShell puts the title on the plank). */
export function LimaFrame({ g, className, style }: { g: FrameGeom; className?: string; style?: CSSProperties }) {
  const id = useId().replace(/:/g, '');
  const u = (n: string) => `url(#${id}${n})`;
  const W = g.x1 - g.x0;
  const H = g.y1 - g.y0;
  const R = Math.min(26, W * 0.05);
  const lip = Math.max(4, W * 0.0107);
  const ix = g.x0 + g.rail;
  const iy = g.y0 + g.rail;
  const iw = W - g.rail * 2;
  const ibottom = g.y1 - g.rail * 0.8;
  const ir = Math.max(8, R - g.rail * 0.6);
  const tray = g.tray || ibottom;
  // the slots: equal width, equal gaps, the same margin at both ends
  const gap = iw * 0.022;
  const sw = (iw - gap * (g.slots + 1)) / g.slots;
  const slotR = Math.min(8, sw * 0.13);
  return (
    <svg className={className} style={style} width={g.w} height={g.h} viewBox={`0 0 ${g.w} ${g.h}`} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}lip`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#bc6739" /><stop offset="1" stopColor="#b15f33" /></linearGradient>
        <linearGradient id={`${id}face`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#feac66" /><stop offset="1" stopColor="#f79c5a" /></linearGradient>
        <linearGradient id={`${id}top`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#ffd8a4" stopOpacity="0.9" /><stop offset="0.012" stopColor="#ffd8a4" stopOpacity="0.35" /><stop offset="0.03" stopColor="#ffd8a4" stopOpacity="0" /></linearGradient>
        <linearGradient id={`${id}crown`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#ffc07e" stopOpacity="0.55" /><stop offset="1" stopColor="#ffc07e" stopOpacity="0.25" /></linearGradient>
        <linearGradient id={`${id}slope`} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#c46b3a" /><stop offset="0.04" stopColor="#d9824a" /><stop offset="0.94" stopColor="#e08a4e" /><stop offset="0.98" stopColor="#ffc585" /><stop offset="1" stopColor="#e19963" />
        </linearGradient>
        <linearGradient id={`${id}parch`} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#eeceb2" /><stop offset="0.12" stopColor="#f6dac0" /><stop offset="0.45" stopColor="#f9e5cc" /><stop offset="0.88" stopColor="#f9e5cc" /><stop offset="1" stopColor="#f2dac3" />
        </linearGradient>
        <radialGradient id={`${id}vig`} cx="0.5" cy="0.5" r="0.7"><stop offset="0.6" stopColor="#e6c2a4" stopOpacity="0" /><stop offset="1" stopColor="#e6c2a4" stopOpacity="0.55" /></radialGradient>
        <linearGradient id={`${id}side`} x1="0" y1="0" x2="1" y2="0">
          <stop stopColor="#fff1dd" stopOpacity="0.9" /><stop offset="0.004" stopColor="#fff1dd" stopOpacity="0" /><stop offset="0.996" stopColor="#fff1dd" stopOpacity="0" /><stop offset="1" stopColor="#fff1dd" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id={`${id}tray`} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#d7956b" /><stop offset="0.02" stopColor="#dd8f62" /><stop offset="0.1" stopColor="#ce7b4d" /><stop offset="0.85" stopColor="#ce7b4d" /><stop offset="1" stopColor="#c0724a" />
        </linearGradient>
        <linearGradient id={`${id}slot`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#9c4a26" /><stop offset="1" stopColor="#b0592f" /></linearGradient>
        <linearGradient id={`${id}slotEdge`} x1="0" y1="0" x2="0" y2="1"><stop offset="0.75" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#ffe2c4" stopOpacity="0.4" /></linearGradient>
        <filter id={`${id}inner`} x="-5%" y="-5%" width="110%" height="110%">
          <feOffset dy="3" in="SourceAlpha" />
          <feGaussianBlur stdDeviation="3.2" />
          <feComposite operator="arithmetic" k2="-1" k3="1" in2="SourceAlpha" />
          <feFlood floodColor="#9c5a2e" floodOpacity="0.35" />
          <feComposite operator="in" in2="SourceAlpha" />
          <feComposite operator="over" in2="SourceGraphic" />
        </filter>
        <filter id={`${id}well`} x="-10%" y="-10%" width="120%" height="120%">
          <feOffset dy="4" in="SourceAlpha" />
          <feGaussianBlur stdDeviation="3.5" />
          <feComposite operator="arithmetic" k2="-1" k3="1" in2="SourceAlpha" />
          <feFlood floodColor="#3d1606" floodOpacity="0.5" />
          <feComposite operator="in" in2="SourceAlpha" />
          <feComposite operator="over" in2="SourceGraphic" />
        </filter>
      </defs>
      {/* the rail: dark lip under, orange face, light top edge, darker outer line, the soft crown highlight */}
      <path d={rr(g.x0, g.y0 + lip, W, H, R, R)} fill={u('lip')} />
      <path d={rr(g.x0, g.y0, W, H, R, R)} fill={u('face')} />
      <path d={rr(g.x0 + 1.5, g.y0 + 1.5, W - 3, H - 3, R - 1.5, R - 1.5)} fill="none" stroke="#bf6434" strokeOpacity="0.55" strokeWidth="2" />
      <path d={rr(g.x0 + 1, g.y0 + 1, W - 2, H - 2, R - 1, R - 1)} fill="none" stroke={u('top')} strokeWidth="2.4" />
      <path d={rr(g.x0 + g.rail * 0.55, g.y0 + g.rail * 0.3, W - g.rail * 1.1, H - g.rail * 0.6, R - 4, R - 4)} fill="none" stroke={u('crown')} strokeWidth="1.4" />
      {/* the inner slope down to the parchment */}
      <path d={rr(ix - 2.5, iy - 2.5, iw + 5, ibottom - iy + 5, ir + 2, ir + 2)} fill={u('slope')} />
      {/* parchment */}
      <path d={rr(ix, iy, iw, tray - iy, ir, g.tray ? 0 : ir)} fill={u('parch')} filter={u('inner')} />
      <path d={rr(ix, iy, iw, tray - iy, ir, g.tray ? 0 : ir)} fill={u('vig')} />
      <path d={rr(ix, iy, iw, tray - iy, ir, g.tray ? 0 : ir)} fill={u('side')} />
      {/* the wooden tray of slots */}
      {g.tray > 0 && (
        <g>
          <path d={rr(ix, tray, iw, ibottom - tray, 0, ir)} fill={u('tray')} />
          <line x1={ix} x2={ix + iw} y1={tray + 0.4} y2={tray + 0.4} stroke="#b9774f" strokeOpacity="0.5" strokeWidth="1.2" />
          <line x1={ix} x2={ix + iw} y1={tray + 1.4} y2={tray + 1.4} stroke="#e9a57a" strokeWidth="1.2" />
          {Array.from({ length: g.slots }, (_, i) => {
            const x = ix + gap + i * (sw + gap);
            const h = g.slotBottom - g.slotTop;
            return (
              <g key={i}>
                <path d={rr(x, g.slotTop, sw, h, slotR, slotR)} fill={u('slot')} filter={u('well')} />
                <path d={rr(x + 0.6, g.slotTop + 0.6, sw - 1.2, h - 1.2, slotR, slotR)} fill="none" stroke={u('slotEdge')} strokeWidth="1.2" />
              </g>
            );
          })}
        </g>
      )}
      {/* rivets near the bottom corners */}
      {[g.x0 + g.rail * 0.42, g.x1 - g.rail * 0.42].map(cx => (
        <circle key={cx} cx={cx} cy={g.y1 - R * 0.9} r="1.6" fill="#bf6434" fillOpacity="0.7" />
      ))}
      {/* the title plank on the top rail, with its sprigs */}
      <PlankShape id={id} x={g.plank.cx - g.plank.w / 2} y={g.plank.y} w={g.plank.w} h={g.plank.h} sprigs />
    </svg>
  );
}

/** The wooden title plank as SVG shapes (inside a frame's SVG). */
function PlankShape({ id, x, y, w, h, sprigs }: { id: string; x: number; y: number; w: number; h: number; sprigs?: boolean }) {
  const lip = h * 0.1;
  const fh = h - lip;
  const r = fh * 0.27;
  const sh = fh * 1.2;
  const sw = sh * (58 / 46);
  return (
    <g>
      <defs>
        <linearGradient id={`${id}plank`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#c25426" /><stop offset="0.55" stopColor="#b94c1e" /><stop offset="1" stopColor="#9c3e17" /></linearGradient>
        <linearGradient id={`${id}bevelT`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#fff" stopOpacity="0.5" /><stop offset="0.22" stopColor="#fff" stopOpacity="0" /></linearGradient>
        <linearGradient id={`${id}bevelB`} x1="0" y1="0" x2="0" y2="1"><stop offset="0.72" stopColor="#5e2a10" stopOpacity="0" /><stop offset="1" stopColor="#5e2a10" stopOpacity="0.5" /></linearGradient>
        <clipPath id={`${id}plankClip`}><path d={rr(x, y, w, fh, r, r)} /></clipPath>
      </defs>
      {sprigs && (
        <>
          <image href={SPRIG} x={x - sw * 0.78} y={y + fh * 0.5 - sh * 0.42} width={sw} height={sh} />
          <image href={SPRIG} x={-(x + w + sw * 0.78)} y={y + fh * 0.5 - sh * 0.42} width={sw} height={sh} transform="scale(-1 1)" />
        </>
      )}
      <path d={rr(x, y + lip, w, fh, r, r)} fill="#6e2a0e" />
      <path d={rr(x, y, w, fh, r, r)} fill={`url(#${id}plank)`} />
      <g clipPath={`url(#${id}plankClip)`} stroke="#7a3a1a" strokeLinecap="round">
        {[0.1, 0.2, 0.29, 0.43, 0.53, 0.63, 0.77, 0.89].map((t, i) => (
          <path
            key={t}
            d={`M${x - 4} ${y + fh * t} C${x + w * 0.3} ${y + fh * t - 0.6} ${x + w * 0.6} ${y + fh * t + 0.8} ${x + w + 4} ${y + fh * t}`}
            strokeOpacity={0.08 + (i % 3) * 0.025}
            strokeWidth={0.9 + (i % 2) * 0.5}
            fill="none"
          />
        ))}
      </g>
      <path d={rr(x + 0.8, y + 0.8, w - 1.6, fh - 1.6, r - 0.8, r - 0.8)} fill="none" stroke={`url(#${id}bevelT)`} strokeWidth="1.4" />
      <path d={rr(x + 0.8, y + 0.8, w - 1.6, fh - 1.6, r - 0.8, r - 0.8)} fill="none" stroke={`url(#${id}bevelB)`} strokeWidth="1.4" />
      <path d={rr(x + fh * 0.13, y + fh * 0.12, w - fh * 0.26, fh * 0.76, r * 0.62, r * 0.62)} fill="none" stroke="#6e2a0e" strokeOpacity="0.45" strokeWidth="1" />
      <path d={rr(x + fh * 0.15, y + fh * 0.145, w - fh * 0.3, fh * 0.71, r * 0.55, r * 0.55)} fill="none" stroke="#fff" strokeOpacity="0.14" strokeWidth="0.7" />
      {[x + fh * 0.37, x + w - fh * 0.37].map(cx => (
        <g key={cx}>
          <ellipse cx={cx} cy={y + fh / 2} rx={fh * 0.06} ry={fh * 0.053} fill="#6e2a0e" />
          <ellipse cx={cx - fh * 0.015} cy={y + fh / 2 - fh * 0.015} rx={fh * 0.024} ry={fh * 0.022} fill="#ffd7b5" fillOpacity="0.7" />
        </g>
      ))}
    </g>
  );
}

/** A standalone title plank (with sprigs unless `bare`), sized to its box; the title text goes inside. */
export function TitlePlank({ children, className, style, bare }: { children?: ReactNode; className?: string; style?: CSSProperties; bare?: boolean }) {
  return (
    <span className={`lima-plank${bare ? ' is-bare' : ''}${className ? ` ${className}` : ''}`} style={style}>
      {children}
    </span>
  );
}

/** The plank as a picture of a fixed size, in the box where a page laid its own title over the old title-plank.png:
    the wood fills the middle of the box (the old picture's plank sat the same way), sprigs at both ends. */
export function PlankArt({ w, h, className, style }: { w: number; h: number; className?: string; style?: CSSProperties }) {
  const id = useId().replace(/:/g, '');
  const ph = Math.round(h * 0.64);
  const px = Math.round(w * 0.06);
  return (
    <svg className={className} style={{ overflow: 'visible', ...style }} width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" focusable="false">
      <PlankShape id={id} x={px} y={Math.round((h - ph) / 2) + 1} w={w - px * 2} h={ph} sprigs />
    </svg>
  );
}
