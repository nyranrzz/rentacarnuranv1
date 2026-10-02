import type { ComponentType } from 'react';

type Loader = () => Promise<{ default: ComponentType }>;

/**
 * Every page chunk lives here once. `App` builds its lazy components from this
 * map, and the prefetcher (src/lib/prefetch.ts) reuses the same importers — so
 * hovering a link warms exactly the chunk the router will ask for, with no
 * duplicated import paths to keep in sync.
 */
export const routeLoaders: Record<string, Loader> = {
  '/': () => import('./pages/Home').then((m) => ({ default: m.Home })),
  '/cars': () => import('./pages/Cars').then((m) => ({ default: m.Cars })),
  '/cars/:id': () => import('./pages/CarDetails').then((m) => ({ default: m.CarDetails })),
  '/reservation/:id': () =>
    import('./pages/Reservation').then((m) => ({ default: m.Reservation })),
  '/about': () => import('./pages/About').then((m) => ({ default: m.About })),
  '/services': () => import('./pages/ServicesPage').then((m) => ({ default: m.ServicesPage })),
  '/faq': () => import('./pages/FAQ').then((m) => ({ default: m.FAQ })),
  '/contact': () => import('./pages/Contact').then((m) => ({ default: m.Contact })),
  '/terms': () => import('./pages/Terms').then((m) => ({ default: m.Terms })),
  '/privacy': () => import('./pages/Privacy').then((m) => ({ default: m.Privacy })),
  '/admin': () => import('./pages/Admin').then((m) => ({ default: m.Admin })),
};

/** Resolve a concrete pathname (with params) to its chunk loader. */
export function loaderForPath(pathname: string): Loader | undefined {
  if (routeLoaders[pathname]) return routeLoaders[pathname];
  if (/^\/cars\/[^/]+$/.test(pathname)) return routeLoaders['/cars/:id'];
  if (/^\/reservation\/[^/]+$/.test(pathname)) return routeLoaders['/reservation/:id'];
  return undefined;
}
