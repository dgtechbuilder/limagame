import { useEffect, type CSSProperties, type ReactNode } from 'react';
import { img } from '../assets';
import { CheckBadge } from './Icons';
import { Img, shrink } from './ui';
import { NavBar } from './Nav';
import { CloseX } from './Success';

const FRAMES = {
  /** 518 × 346 frame: Shop, Farming Steps, Storage, Value Addition, Select Process, Harvest Info */
  shop: { src: img.modalShop, w: 518, h: 346, titleTop: 20 },
  /** 647 × 346 frame: Sale of produce, Outcome comparison */
  wide: { src: img.modalWide, w: 647, h: 346, titleTop: 16 },
  /** 616 × 402 frame: Harvest timing, Rewards & Discounts Hub */
  tall: { src: img.modalTall, w: 616, h: 402, titleTop: 18 },
} as const;

export type FrameKind = keyof typeof FRAMES;

export function ModalShell({
  frame,
  x,
  y,
  title,
  label,
  titleSize = 15,
  onClose,
  isMenu,
  children,
}: {
  frame: FrameKind;
  x: number;
  y: number;
  title: string;
  /** the dialog's accessible name, when it is not the title on the frame */
  label?: string;
  titleSize?: number;
  onClose: () => void;
  /** the main menu itself: it has no Menu button */
  isMenu?: boolean;
  children: ReactNode;
}) {
  const f = FRAMES[frame];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="abs" style={{ inset: 0 }} role="dialog" aria-modal="true" aria-label={label ?? title}>
      <div className="scrim" onClick={onClose} />
      <div className="modal-frame" style={{ left: x, top: y, width: f.w, height: f.h }}>
        <img className="frame-img" src={f.src} alt="" draggable={false} />
        <p className="modal-title" style={{ top: f.titleTop, fontSize: shrink(titleSize) }}>{title}</p>
      </div>
      <div className="abs" style={{ inset: 0, pointerEvents: 'none', animation: 'pop 0.2s ease both' }}>
        <div style={{ pointerEvents: 'auto' }}>{children}</div>
      </div>
      {/* Back, Menu and Farm in the top bar, top right, as on every page (docs/ui-spacing-plan.md §2): one place to
          navigate, and the frame's own ✕ is gone */}
      <NavBar horizontal onBack={onClose} hideMenu={isMenu} style={{ right: 62, top: 8 }} />
      <CloseX className="page-x" onClick={onClose} />
    </div>
  );
}

export interface SideItem {
  id: string;
  label: string;
  icon: string;
  iconOn: string;
  size: [number, number];
  sizeOn: [number, number];
  done?: boolean;
  locked?: boolean;
}

/** Dark translucent column of tabs on the left of Shop / Farming Steps. */
export function IconSidebar({
  items,
  active,
  onPick,
  centerX,
  centerY,
  gap,
  label,
}: {
  items: SideItem[];
  active: string;
  onPick: (id: string) => void;
  centerX: number;
  centerY: number;
  gap: number;
  label: string;
}) {
  return (
    <nav
      className="sidebar"
      aria-label={label}
      style={{ left: centerX, top: centerY, translate: '-50% -50%', gap }}
    >
      {items.map((it, i) => {
        const on = it.id === active;
        const [w, h] = on ? it.sizeOn : it.size;
        return (
          <div key={it.id} style={{ display: 'contents' }}>
            {i > 0 && <span className="side-sep" style={{ width: 63 }} />}
            <button
              type="button"
              className="side-item"
              onClick={() => onPick(it.id)}
              aria-current={on ? 'page' : undefined}
              aria-label={it.locked ? `${it.label} (locked)` : undefined}
              style={{ opacity: it.locked && !on ? 0.45 : 1 }}
            >
              <span className={`side-ico${on ? ' is-on' : ''}`}>
                <Img src={on ? it.iconOn : it.icon} w={w} h={h} />
                {it.done && <CheckBadge />}
              </span>
              <span>{it.label}</span>
            </button>
          </div>
        );
      })}
    </nav>
  );
}

export function TextSidebar({
  items,
  active,
  onPick,
  style,
  label,
}: {
  items: { id: number; label: string }[];
  active: number;
  onPick: (id: number) => void;
  style: CSSProperties;
  label: string;
}) {
  return (
    <nav className="sidebar" aria-label={label} style={{ gap: 8, ...style }}>
      {items.map(it => {
        const on = it.id === active;
        return (
          <button
            key={it.id}
            type="button"
            onClick={() => onPick(it.id)}
            aria-current={on ? 'page' : undefined}
            style={{
              width: 72,
              height: 32,
              borderRadius: 'var(--radius-md)',
              border: on ? '1px solid var(--select-ring)' : '1px solid transparent',
              background: on ? 'rgba(255,176,5,0.08)' : 'transparent',
              color: '#fff',
              fontSize: 9.5,
              fontWeight: 700,
              whiteSpace: 'nowrap',
            }}
          >
            {it.label}
          </button>
        );
      })}
    </nav>
  );
}
