import { forwardRef } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { prefetchPath } from '../../lib/prefetch';

/**
 * `Link` that warms the destination's code chunk as soon as the user shows
 * intent — hover, keyboard focus or touch. Navigation then renders immediately
 * instead of waiting on a cold chunk, which is what makes page changes feel
 * instantaneous on a decent connection.
 *
 * Pointer-down is deliberately not used: on touch that already means "navigate",
 * so the prefetch would arrive too late to help.
 */
export const PrefetchLink = forwardRef<HTMLAnchorElement, LinkProps>(function PrefetchLink(
  { to, onMouseEnter, onFocus, onTouchStart, ...rest },
  ref
) {
  const warm = () => {
    if (typeof to === 'string') prefetchPath(to.split('?')[0].split('#')[0]);
  };

  return (
    <Link
      ref={ref}
      to={to}
      onMouseEnter={(event) => {
        warm();
        onMouseEnter?.(event);
      }}
      onFocus={(event) => {
        warm();
        onFocus?.(event);
      }}
      onTouchStart={(event) => {
        warm();
        onTouchStart?.(event);
      }}
      {...rest}
    />
  );
});
