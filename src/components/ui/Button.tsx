import type { ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { cn } from '../../lib/utils';
import { track } from '../../lib/analytics';
import { PrefetchLink } from './PrefetchLink';

interface CtaLinkProps {
  to: string;
  children: ReactNode;
  className?: string;
  /** Show the arrow that nudges forward on hover. */
  withArrow?: boolean;
  /** Analytics event name; defaults to `cta_click`. */
  event?: string;
}

/**
 * Primary call to action — a gold pill that lifts on hover while a light sheen
 * sweeps across it and the arrow slides forward, then settles back on press.
 * The motion lives in CSS (`index.css`) so `prefers-reduced-motion` can
 * neutralise it without any branching here.
 *
 * Uses `PrefetchLink`, so the destination's code chunk is already downloading
 * by the time the user commits to the click.
 */
export function CtaLink({ to, children, className, withArrow = true, event }: CtaLinkProps) {
  return (
    <PrefetchLink
      to={to}
      onClick={() => track(event ?? 'cta_click', { destination: to })}
      className={cn('cta-button', className)}
    >
      <span className="cta-content">{children}</span>
      {withArrow && <ArrowRight className="cta-arrow h-4 w-4" aria-hidden="true" />}
      <span className="cta-sheen" aria-hidden="true" />
    </PrefetchLink>
  );
}
