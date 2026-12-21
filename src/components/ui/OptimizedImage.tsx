import { cn } from '@/utils/cn';

interface OptimizedImageProps {
  /** Chemin vers le fichier JPEG de référence (la variante .webp du même nom est chargée en priorité) */
  src: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  loading?: 'lazy' | 'eager';
  sizes?: string;
}

/**
 * Composant image optimisé : sert le format WebP léger avec repli JPEG,
 * dimensions explicites (zéro CLS) et décodage asynchrone.
 */
export function OptimizedImage({
  src,
  alt,
  width,
  height,
  className,
  loading = 'lazy',
  sizes,
}: OptimizedImageProps) {
  const webpSrc = src.replace(/\.(jpe?g|png)$/i, '.webp');
  const hasWebp = webpSrc !== src;

  return (
    <picture className="block h-full w-full">
      {hasWebp && <source srcSet={webpSrc} type="image/webp" sizes={sizes} />}
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={loading}
        decoding="async"
        sizes={sizes}
        className={cn('block h-full w-full', className)}
      />
    </picture>
  );
}
