/**
 * Tiny, provider-agnostic event tracker.
 *
 * Nothing is bundled and no data leaves the page until an analytics script is
 * loaded: we simply forward to whatever is already on `window`. Drop in GA4
 * (`window.dataLayer` via gtag.js), Plausible or a custom collector and the
 * events below start flowing with no further code changes.
 */
type Params = Record<string, string | number | boolean | undefined>;

interface AnalyticsWindow extends Window {
  dataLayer?: Array<Record<string, unknown>>;
  plausible?: (event: string, options?: { props?: Params }) => void;
}

/** Fire a product event. Silent no-op when no provider is present. */
export function track(event: string, params?: Params): void {
  if (typeof window === 'undefined') return;
  const w = window as AnalyticsWindow;
  try {
    w.dataLayer?.push({ event, ...params });
    w.plausible?.(event, params ? { props: params } : undefined);
  } catch {
    // Analytics must never break the booking flow.
  }
}
