import { CarFront } from 'lucide-react';

/**
 * Shown while a lazily-loaded route chunk is still being fetched: the brand's
 * car sitting inside a rotating neon ring, both in the site's gold. Deliberately
 * quiet, and centred in the viewport so a slow connection feels intentional
 * rather than broken.
 */
export function PageLoader() {
  return (
    <div
      className="flex min-h-[70vh] items-center justify-center bg-background"
      role="status"
      aria-busy="true"
      aria-live="polite"
    >
      <div className="flex flex-col items-center gap-5">
        <span className="loader-orbit" aria-hidden="true">
          <span className="loader-ring" />
          <CarFront className="loader-car h-6 w-6" />
        </span>
        <span className="text-[11px] font-semibold tracking-[0.35em] text-text-muted/80">
          NURAN RENT A CAR
        </span>
      </div>
    </div>
  );
}
