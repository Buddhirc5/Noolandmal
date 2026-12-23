import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { guides } from "@/data/guides";
import { landings } from "@/data/landings";
import { listDesigns } from "@/lib/server/catalog";
import { listGallery } from "@/lib/server/gallery";

export const revalidate = 3600;

/** Only pages worth finding in search. `lastModified` is left out where the real date isn't known. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [designs, gallery] = await Promise.all([listDesigns(), listGallery()]);
  const url = (p: string) => `${site.url}${p === "/" ? "" : p}`;
  const pics = (list: string[]) => list.slice(0, 10).map((i) => (i.startsWith("/") ? url(i) : i));
  const pages = ["/", "/collection", "/custom", "/how-it-works", "/pricing", "/faq", "/designer", "/gallery", "/size-guide", "/guides", "/contact", "/refer", "/creators", "/terms", "/privacy"];
  return [
    ...pages.map((p) => ({ url: url(p) })),
    ...landings.map((l) => ({ url: url(`/dresses/${l.slug}`) })),
    ...designs.map((d) => ({ url: url(`/collection/${d.slug}`), lastModified: d.updated_at, images: pics([...d.images, ...Object.values(d.color_images).flatMap((v) => v.slice(0, 1))]) })),
    ...gallery.map((g) => ({ url: url(`/gallery/${g.slug}`), lastModified: g.created_at, images: pics(g.images) })),
    ...guides.map((g) => ({ url: url(`/guides/${g.slug}`), lastModified: g.updated, images: pics([g.image.src]) })),
  ];
}
