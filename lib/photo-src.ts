// Finds the ready-made sizes of a site photo (see scripts/build-photos.mjs).
import manifest from "./photo-manifest.json";

const WIDTHS = [160, 320, 480, 640, 960, 1200];
const table = manifest as Record<string, string>;

export interface PhotoSet {
  avif: string;
  webp: string;
  width: number;
  /** average colour, shown until the photo arrives */
  color: string;
}

export function photoSet(src: string): PhotoSet | null {
  const m = table[src];
  if (!m) return null;
  const [w, hex] = m.split("#");
  const width = Number(w);
  const base = `/photos${src.replace(/\.webp$/, "")}`;
  const widths = [...WIDTHS.filter((x) => x < width - 100), width];
  const set = (ext: string) => widths.map((x) => `${base}-${x}.${ext} ${x}w`).join(", ");
  return { avif: set("avif"), webp: set("webp"), width, color: `#${hex}` };
}

const warmed = new Map<string, Promise<void>>();
/** Fetches a photo ahead of time (e.g. when a finger lands on a colour) in the size `sizes` will need. */
export function warmPhoto(src: string | undefined, sizes: string): Promise<void> {
  if (!src || typeof window === "undefined") return Promise.resolve();
  const already = warmed.get(src);
  if (already) return already;
  const set = photoSet(src);
  if (!set) return Promise.resolve();
  const pic = document.createElement("picture");
  const source = document.createElement("source");
  source.type = "image/avif";
  source.sizes = sizes;
  source.srcset = set.avif;
  const img = document.createElement("img");
  img.decoding = "async";
  pic.append(source, img);
  img.sizes = sizes;
  img.srcset = set.webp;
  const done = img.decode().catch(() => {
    warmed.delete(src);
  });
  warmed.set(src, done);
  return done;
}
