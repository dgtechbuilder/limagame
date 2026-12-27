import type { CSSProperties, ReactNode } from 'react';
import frameUrl from '../art/lima/frame.webp';
import signpostUrl from '../art/lima/signpost.svg';

/* Dean's Figma art, as exported: nothing here is drawn in code. scripts/figma-art.py cuts the pieces in src/art/lima
   out of the Figma exports in design-refs/lima-kit, and tests/figma-art.spec.ts compares them with Figma's own renders.
   - signpost, plank, buttons, slots, tray: "Lima UX Modal" (fileKey tFhiqqXalAtzvEwXEEW4zJ)
   - the plain frame, for pop-ups with no slots: "29 Oct Farm Management App" (dvRxEJtTy8rGBPIVmCLb4E, node 19:223)
   The CSS side (.lima-edge, .lima-sign, .gold-btn …) is the Lima block in src/styles.css. See docs/lima-modal.md. */

/** Where a pop-up's rail and signpost sit, in the pop-up's own pixels. */
export interface FrameGeom {
  w: number;
  h: number;
  /** the rail's outer box (the face, without the darker lip under it) */
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  /** the signpost on the top rail: centre x, top, width, height (lip included) */
  plank: { cx: number; y: number; w: number; h: number };
}

/** The three sizes the pop-ups use. */
export const FRAME_GEOM = {
  /** 518 × 346: Shop, Farming Steps, Storage, Value Addition, Select Process, Harvest Info, Main menu */
  shop: { w: 518, h: 346, x0: 26, y0: 39, x1: 492, y1: 311, plank: { cx: 259, y: 14, w: 176, h: 34 } },
  /** 647 × 346: Sale of produce, Season results, the starter plant */
  wide: { w: 647, h: 346, x0: 11, y0: 32, x1: 636, y1: 318, plank: { cx: 323.5, y: 8, w: 196, h: 34 } },
  /** 616 × 402: Harvest timing, Rewards & Discounts, Farmer training */
  tall: { w: 616, h: 402, x0: 31, y0: 37, x1: 585, y1: 361, plank: { cx: 308, y: 9, w: 204, h: 36 } },
} satisfies Record<string, FrameGeom>;

/** The Figma frame's face is 456 tall; its corners and rail are scaled with the pop-up's height. */
const FACE_H = 456;
/** The signpost picture: a 66-tall plank with 48 each side for the leaves, 2 above and 20 below for the shadow. */
const SIGN = { plank: 66, side: 48, top: 2, all: 88 };

// fetched with the app, so the first pop-up doesn't open without its frame
if (typeof Image !== 'undefined') for (const src of [frameUrl, signpostUrl]) new Image().src = src;

/** The signpost with its plank at this box; the leaves and shadow reach outside it. */
function Signpost({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  const s = h / SIGN.plank;
  return (
    <img
      src={signpostUrl}
      alt=""
      draggable={false}
      style={{ position: 'absolute', left: x - SIGN.side * s, top: y - SIGN.top * s, width: w + SIGN.side * 2 * s, height: SIGN.all * s, maxWidth: 'none' }}
    />
  );
}

/** The frame and its signpost. Content goes over it (ModalShell puts the title on the plank). */
export function LimaFrame({ g, className, style }: { g: FrameGeom; className?: string; style?: CSSProperties }) {
  const box = { left: g.x0, top: g.y0, width: g.x1 - g.x0, height: g.y1 - g.y0 };
  return (
    <div className={className} style={style} aria-hidden="true">
      <span className="lima-frame" style={{ position: 'absolute', ...box, '--s': box.height / FACE_H } as CSSProperties} />
      <Signpost x={g.plank.cx - g.plank.w / 2} y={g.plank.y} w={g.plank.w} h={g.plank.h} />
    </div>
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

/** The signpost in a box where a page lays its own title over it: the plank fills the middle of the box. */
export function PlankArt({ w, h, className, style }: { w: number; h: number; className?: string; style?: CSSProperties }) {
  const ph = Math.round(h * 0.64);
  const px = Math.round(w * 0.06);
  return (
    <span className={className} style={{ position: 'relative', display: 'block', width: w, height: h, ...style }} aria-hidden="true">
      <Signpost x={px} y={Math.round((h - ph) / 2) + 1} w={w - px * 2} h={ph} />
    </span>
  );
}
