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

export function MediaImage({
  src,
  alt,
  className,
  loading = 'lazy',
  fetchPriority,
}: MediaImageProps) {
  const [failed, setFailed] = useState(false);
  return (
    <img
      src={failed ? FALLBACK : src}
      alt={alt}
      loading={loading}
      decoding="async"
      // Reserve layout space before the bytes arrive → no CLS when images pop in.
      width={800}
      height={600}
      fetchPriority={fetchPriority}
      onError={() => setFailed(true)}
      className={cn('bg-surface', className)}
    />
  );
}
