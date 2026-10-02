import { loaderForPath } from '../routes';

/**
 * Chunk paths already requested, so a fast cursor sweeping across the nav does
 * not fire the same dynamic import repeatedly.
 */
const requested = new Set<string>();

/**
 * Start downloading the code for a route before it is navigated to. Browsers
 * dedupe concurrent imports of the same module, but we guard anyway to keep the
 * intent explicit. Failures are swallowed: a prefetch must never surface an
 * error to the user — the router will load the chunk properly when needed.
 */
export function prefetchPath(pathname: string): void {
  if (!pathname || requested.has(pathname)) return;
  const loader = loaderForPath(pathname);
  if (!loader) return;
  requested.add(pathname);
  void loader().catch(() => requested.delete(pathname));
}
