import { useState, type ReactNode } from 'react';
import { ArchivePlaceholderFrame } from './ArchivePlaceholderFrame';

export interface GalleryImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  loading?: 'eager' | 'lazy';
  decoding?: 'async' | 'sync' | 'auto';
  fetchPriority?: 'high' | 'low' | 'auto';
  className?: string;
  fallback?: ReactNode;
  fallbackLabel?: string;
  fallbackCaption?: string;
  fallbackAspectClassName?: string;
  fallbackTheme?: 'light' | 'dark';
}

/**
 * Resilient image wrapper that swaps broken or missing image URLs for an
 * editorial ArchivePlaceholderFrame (or custom fallback). Automatically
 * resets its error state whenever `src` changes.
 */
export function GalleryImage({
  src,
  alt,
  width,
  height,
  loading = 'lazy',
  decoding = 'async',
  fetchPriority,
  className,
  fallback,
  fallbackLabel,
  fallbackCaption,
  fallbackAspectClassName = 'aspect-[5/4]',
  fallbackTheme = 'light',
}: GalleryImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const hasError = !src || failedSrc === src;

  if (hasError) {
    if (fallback !== undefined) {
      return <>{fallback}</>;
    }
    return (
      <ArchivePlaceholderFrame
        label={fallbackLabel ?? alt}
        caption={fallbackCaption ?? 'Photograph temporarily unavailable.'}
        aspectClassName={fallbackAspectClassName}
        theme={fallbackTheme}
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={loading}
      decoding={decoding}
      fetchPriority={fetchPriority}
      className={className}
      onError={() => setFailedSrc(src)}
    />
  );
}
