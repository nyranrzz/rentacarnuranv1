import { useState } from 'react';
import { cn } from '../../lib/utils';

interface MediaImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
  fetchPriority?: 'high' | 'low' | 'auto';
}

const FALLBACK =
  'data:image/svg+xml;charset=UTF-8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><rect fill="#151515" width="800" height="600"/><text x="50%" y="50%" fill="#A0A0A0" font-family="sans-serif" font-size="22" text-anchor="middle">Nuran Rent a Car</text></svg>`
  );

/**
 * Image with a graceful load state.
 *
 * While the bytes are in flight the element shows a slow diagonal shimmer over
 * its dark surface, so a slow CDN reads as "loading" instead of a dead black
 * rectangle. Once the image paints it cross-fades from soft-focus to sharp —
 * the cheap version of a blur-up placeholder, with no extra bytes to download.
 *
 * Both effects are CSS animations, so `prefers-reduced-motion` collapses them
 * to the final state automatically.
 */
export function MediaImage({
  src,
  alt,
  className,
  loading = 'lazy',
  fetchPriority,
}: MediaImageProps) {
  const [state, setState] = useState<'loading' | 'loaded' | 'failed'>('loading');

  return (
    <img
      src={state === 'failed' ? FALLBACK : src}
      alt={alt}
      loading={loading}
      decoding="async"
      // Reserve layout space before the bytes arrive → no CLS when images pop in.
      width={800}
      height={600}
      fetchPriority={fetchPriority}
      onLoad={() => setState('loaded')}
      onError={() => setState('failed')}
      className={cn(
        'bg-surface',
        state === 'loading' && 'img-loading',
        state === 'loaded' && 'img-reveal',
        className
      )}
    />
  );
}
