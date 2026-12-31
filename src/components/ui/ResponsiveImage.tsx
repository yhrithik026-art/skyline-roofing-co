interface ResponsiveImageProps {
  base: string;
  widths: readonly number[];
  width: number;
  height: number;
  sizes: string;
  alt: string;
  className?: string;
  loading?: 'eager' | 'lazy';
  fetchPriority?: 'high' | 'low' | 'auto';
}

export function ResponsiveImage({
  base,
  widths,
  width,
  height,
  sizes,
  alt,
  className,
  loading = 'lazy',
  fetchPriority,
}: ResponsiveImageProps) {
  const fallbackWidth = widths[widths.length - 1] ?? width;
  const srcSet = widths.map((w) => `/images/${base}-${w}.webp ${w}w`).join(', ');

  return (
    <img
      className={className}
      src={`/images/${base}-${fallbackWidth}.webp`}
      srcSet={srcSet}
      sizes={sizes}
      width={width}
      height={height}
      alt={alt}
      loading={loading}
      decoding="async"
      fetchPriority={fetchPriority}
    />
  );
}
