import { useLocation } from 'react-router-dom';

/**
 * Slim gold beam that sweeps across the top of the viewport once per route
 * change. It is a single CSS animation restarted by keying the element on the
 * pathname — no state, no timers, and reduced motion collapses it to nothing.
 */
export function RouteProgress() {
  const { pathname } = useLocation();
  return <div key={pathname} className="route-progress" aria-hidden="true" />;
}
