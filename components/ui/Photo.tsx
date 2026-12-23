import NextImage from "next/image";
import { photoSet } from "@/lib/photo-src";

export interface PhotoProps {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  /** the main photo of the page: fetched first */
  priority?: boolean;
  /** load now rather than when scrolled near (without jumping the queue) */
  eager?: boolean;
  /** draw in the same frame (for a photo that is already loaded) */
  sync?: boolean;
  draggable?: boolean;
  onLoad?: () => void;
  ref?: React.Ref<HTMLImageElement>;
}

/**
 * Fills its (relative) parent with a photo. Site photos come from ready-made AVIF/WebP files;
 * anything uploaded later in the admin falls back to Next's image service.
 */
export function Photo({ src, alt, sizes, className = "", priority = false, eager = false, sync = false, draggable, onLoad, ref }: PhotoProps) {
  const set = photoSet(src);
  if (!set) return <NextImage ref={ref} src={src} alt={alt} fill sizes={sizes} className={className} priority={priority} loading={priority ? undefined : eager ? "eager" : "lazy"} quality={75} draggable={draggable} onLoad={onLoad} />;
  // no preload(): it would also run when a page is only prefetched, and pull down photos nobody has asked for
  return (
    <picture>
      <source type="image/avif" srcSet={set.avif} sizes={sizes} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={ref}
        src={src}
        srcSet={set.webp}
        sizes={sizes}
        alt={alt}
        loading={priority || eager ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding={sync ? "sync" : "async"}
        draggable={draggable}
        onLoad={onLoad}
        className={`absolute inset-0 h-full w-full ${className}`}
        style={{ backgroundColor: set.color }}
      />
    </picture>
  );
}
