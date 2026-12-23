import type { Metadata } from "next";
import { site } from "@/config/site";

/** Title, description, canonical and share-card tags for one public page, all in step with each other. */
export function pageMeta({ title, description, path, image, type = "website", absoluteTitle = false }: { title: string; description: string; path: string; image?: { url: string; width?: number; height?: number; alt?: string } | null; type?: "website" | "article"; absoluteTitle?: boolean }): Metadata {
  // `image: null` leaves the picture to an opengraph-image file next to the page
  const images = image === null ? undefined : [image ?? { url: "/opengraph-image", width: 1200, height: 630, alt: `${site.name} — made-to-order dresses in Sri Lanka` }];
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: { type, siteName: site.name, locale: "en_LK", url: path, title, description, ...(images ? { images } : {}) },
    twitter: { card: "summary_large_image", title, description, ...(images ? { images: images.map((i) => i.url) } : {}) },
  };
}
