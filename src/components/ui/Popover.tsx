import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../../lib/utils';

/** Must match the exit duration in index.css. */
const EXIT_MS = 130;
/** Minimum breathing room between a panel and the viewport edge. */
const MARGIN = 8;
/**
 * Sub-pixel slack for the "does it fit underneath?" test. Browsers clamp scroll
 * offsets to whole pixels, so a panel that fits by a hair could otherwise be
 * judged too tall on the follow-up measurement and flip after being nudged.
 */
const FIT_SLACK = 2;

type Placement = 'top' | 'bottom';

interface Geometry {
  left: number;
  top: number;
  width: number;
  placement: Placement;
}

/**
 * Shared panel chrome for every floating surface in the app (dropdowns,
 * calendars). Keeping it in one place is what makes the panels feel like
 * siblings: same radius, border, elevation and hairline highlight.
 */
export const panelClassName =
  'relative overflow-hidden rounded-2xl border border-border-subtle bg-surface ' +
  'shadow-[0_24px_70px_-20px_rgba(0,0,0,0.95)] ring-1 ring-white/[0.03] ' +
  'before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:h-px ' +
  'before:bg-gradient-to-r before:from-transparent before:via-white/10 before:to-transparent';

interface PopoverProps {
  open: boolean;
  /** Element the panel hangs from — usually the trigger's wrapper. */
  anchorRef: RefObject<HTMLElement | null>;
  onClose: () => void;
  /**
   * Follow the anchor's width exactly (dropdowns sit flush under their field).
   * When false the panel uses min/max width, still centered on the anchor.
   */
  matchAnchorWidth?: boolean;
  minWidth?: number;
  maxWidth?: number;
  /** Vertical gap between anchor and panel. */
  offset?: number;
  children: ReactNode;
  className?: string;
  role?: string;
  ariaLabel?: string;
  id?: string;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

/**
 * Work out where the panel goes: below the anchor, centered on it, always
 * inside the viewport.
 *
 * Everything is read/written straight from the DOM (`getBoundingClientRect`,
 * `offsetHeight`) rather than through React state, for two reasons:
 * `offsetHeight` is a layout metric so it ignores the enter transform (the
 * first measurement is already correct), and the scroll handler can move the
 * panel without triggering a re-render.
 */
function measure(
  anchor: HTMLElement,
  panel: HTMLElement,
  wrapper: HTMLElement,
  matchAnchorWidth: boolean,
  minWidth: number,
  maxWidth: number,
  offset: number,
  /**
   * When the panel does not fit underneath, first try nudging the page up the
   * few pixels that are missing so the panel can still open downwards — the
   * direction people expect. Only the opening measurement may nudge.
   */
  nudge: boolean
): Geometry {
  let anchorRect = anchor.getBoundingClientRect();
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;
  const available = viewportWidth - MARGIN * 2;

  // Width first: the height below depends on it.
  const desired = matchAnchorWidth ? anchorRect.width : minWidth;
  const width = Math.round(
    clamp(desired, Math.min(minWidth, available), Math.min(maxWidth, available))
  );
  wrapper.style.width = `${width}px`;

  const height = panel.offsetHeight;
  // Centered on the anchor, then shifted back inside the viewport if the anchor
  // sits near an edge (never half-off-screen on a narrow phone).
  const left = Math.round(
    clamp(
      anchorRect.left + anchorRect.width / 2 - width / 2,
      MARGIN,
      Math.max(MARGIN, viewportWidth - MARGIN - width)
    )
  );

  let below = anchorRect.bottom + offset;
  let above = anchorRect.top - offset - height;
  let placement: Placement = 'bottom';

  if (height > viewportHeight - below - MARGIN + FIT_SLACK) {
    // How far the page would have to move up for the panel to fit below.
    const missing = below + height + MARGIN - viewportHeight + FIT_SLACK;
    const scrollable =
      document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
    // A small nudge beats flipping; a big jump would be more disorienting than
    // opening above the field, so it is capped at half a screen.
    const canNudge =
      nudge && missing > 0 && missing <= scrollable && missing <= viewportHeight * 0.5;
    if (canNudge) {
      window.scrollBy(0, missing);
      anchorRect = anchor.getBoundingClientRect();
      below = anchorRect.bottom + offset;
      above = anchorRect.top - offset - height;
    } else if (above >= MARGIN) {
      placement = 'top';
    }
  }

  const top = Math.round(
    clamp(
      placement === 'top' ? above : below,
      MARGIN,
      Math.max(MARGIN, viewportHeight - MARGIN - height)
    )
  );

  return { left, top, width, placement };
}

/**
 * Anchored floating panel.
 *
 * - Rendered through a portal on `document.body`, so no ancestor `overflow`,
 *   transform or z-index can clip it or trap it in the wrong stacking context.
 * - Two nested elements: an outer positioning wrapper moved with `transform`,
 *   and the inner animated panel. Keeping positioning and transitions on
 *   separate nodes is the recommended split (they both write `transform`).
 * - Repositions on scroll/resize without re-rendering, and closes itself once
 *   the anchor has scrolled out of sight.
 */
export function Popover({
  open,
  anchorRef,
  onClose,
  matchAnchorWidth = false,
  minWidth = 240,
  maxWidth = 420,
  offset = 8,
  children,
  className,
  role = 'dialog',
  ariaLabel,
  id,
}: PopoverProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  // Last geometry actually written to the DOM (may be ahead of React state,
  // because scrolling repositions imperatively).
  const appliedRef = useRef<Geometry | null>(null);
  // One page nudge per opening: never while the panel is already up.
  const nudgedRef = useRef(false);
  // Kept mounted while the exit animation plays.
  const [mounted, setMounted] = useState(open);
  const [geometry, setGeometry] = useState<Geometry | null>(null);

  useEffect(() => {
    if (open) {
      setMounted(true);
      return;
    }
    // Re-arm the nudge so the next opening may use it again.
    nudgedRef.current = false;
    const timer = window.setTimeout(() => setMounted(false), EXIT_MS);
    return () => window.clearTimeout(timer);
  }, [open]);

  // Runs on every commit while open: content height changes (a new month, more
  // options) must reposition the panel too. The equality check in `appliedRef`
  // keeps it from looping or fighting the scroll handler.
  useLayoutEffect(() => {
    if (!open) return;
    const anchor = anchorRef.current;
    const panel = panelRef.current;
    const wrapper = wrapperRef.current;
    if (!anchor || !panel || !wrapper) return;

    const next = measure(
      anchor,
      panel,
      wrapper,
      matchAnchorWidth,
      minWidth,
      maxWidth,
      offset,
      !nudgedRef.current
    );
    nudgedRef.current = true;
    const prev = appliedRef.current;
    if (
      prev &&
      prev.left === next.left &&
      prev.top === next.top &&
      prev.width === next.width &&
      prev.placement === next.placement
    ) {
      return;
    }
    appliedRef.current = next;
    wrapper.style.transform = `translate3d(${next.left}px, ${next.top}px, 0)`;
    setGeometry(next);
  });

  // Follow scroll / resize / orientation change. Pure DOM writes on purpose:
  // no re-render per frame, so the panel tracks the page at 60fps.
  useEffect(() => {
    if (!open) return;
    let frame = 0;
    const reposition = () => {
      frame = 0;
      const anchor = anchorRef.current;
      const panel = panelRef.current;
      const wrapper = wrapperRef.current;
      if (!anchor || !panel || !wrapper) return;
      const rect = anchor.getBoundingClientRect();
      // Anchor gone from the screen → a floating panel left behind is noise.
      if (rect.bottom < 0 || rect.top > window.innerHeight) {
        onClose();
        return;
      }
      const next = measure(anchor, panel, wrapper, matchAnchorWidth, minWidth, maxWidth, offset, false);
      appliedRef.current = next;
      wrapper.style.transform = `translate3d(${next.left}px, ${next.top}px, 0)`;
    };
    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(reposition);
    };
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.visualViewport?.addEventListener('resize', schedule);
    window.visualViewport?.addEventListener('scroll', schedule);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.visualViewport?.removeEventListener('resize', schedule);
      window.visualViewport?.removeEventListener('scroll', schedule);
    };
  }, [open, onClose, anchorRef, matchAnchorWidth, minWidth, maxWidth, offset]);

  // Close on outside tap (pointerdown covers touch, mouse and stylus) and on
  // Escape. Touches inside the anchor or the panel are ignored — the trigger
  // already toggles itself.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (panelRef.current?.contains(target)) return;
      if (anchorRef.current?.contains(target)) return;
      onClose();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose, anchorRef]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div
      ref={wrapperRef}
      // Positioning wrapper only. Never set a transition here — the outer
      // transform must jump instantly or the panel would glide after scroll.
      style={{
        position: 'fixed',
        left: 0,
        top: 0,
        zIndex: 80,
        visibility: geometry ? 'visible' : 'hidden',
        pointerEvents: 'none',
      }}
    >
      {mounted && (
        <div
          ref={panelRef}
          id={id}
          role={role}
          aria-label={ariaLabel}
          data-state={open ? 'open' : 'closed'}
          // Grows out of the edge it is anchored to (top for a panel that opens
          // downwards), which is what makes the motion read as "coming from the
          // field".
          style={
            {
              transformOrigin: geometry?.placement === 'top' ? 'bottom center' : 'top center',
              '--popover-slide': geometry?.placement === 'top' ? '6px' : '-6px',
            } as CSSProperties
          }
          className={cn('popover-panel pointer-events-auto w-full', panelClassName, className)}
        >
          {children}
        </div>
      )}
    </div>,
    document.body
  );
}
