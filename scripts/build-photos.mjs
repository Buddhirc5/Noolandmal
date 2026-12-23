// Pre-makes every photo on the site in several sizes (AVIF + WebP) so pages never wait
// for an on-demand image service. Runs before `next build` and `next dev`.
//   public/catalog/x/front.webp  →  public/photos/catalog/x/front-480.avif, …
// Finished files are kept in .next/cache/photos, which survives between deployments.
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const SRC = ["catalog", "gallery", "brand"];
const OUT = path.join(ROOT, "public/photos");
const CACHE = path.join(ROOT, ".next/cache/photos");
const MANIFEST = path.join(ROOT, "lib/photo-manifest.json");
const WIDTHS = [160, 320, 480, 640, 960, 1200];
const RECIPE = "v3-trim-avif52-webp74"; // change when the settings below change

const files = SRC.flatMap((d) => fs.readdirSync(path.join(ROOT, "public", d), { recursive: true, withFileTypes: true }))
  .filter((e) => e.isFile() && e.name.endsWith(".webp"))
  .map((e) => path.relative(path.join(ROOT, "public"), path.join(e.parentPath, e.name)))
  .sort();

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(CACHE, { recursive: true });

const manifest = {};
let made = 0;

/**
 * Most catalogue photos were cut from four-picture collages and still carry a few pixels of the
 * white line between pictures. Finds how many near-white lines sit on each edge, compared with
 * the photo a little further in, and cuts them off (the originals stay as they are).
 */
async function withoutWhiteEdge(input) {
  const { data, info } = await sharp(input).greyscale().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h, channels: c } = info;
  const mean = (n, at) => {
    let s = 0;
    for (let i = 0; i < n; i += 4) s += data[at(i) * c];
    return s / Math.ceil(n / 4);
  };
  const REF = 24;
  const lines = (level) => {
    const inside = level(REF);
    let i = 0;
    while (i < REF - 4 && level(i) > 240 && level(i) > inside + 6) i++;
    return i ? i + 2 : 0; // two more for the blurred edge of the line
  };
  const left = lines((x) => mean(h, (y) => y * w + x));
  const right = lines((x) => mean(h, (y) => y * w + w - 1 - x));
  const top = lines((y) => mean(w, (x) => y * w + x));
  const bottom = lines((y) => mean(w, (x) => (h - 1 - y) * w + x));
  if (!(left + right + top + bottom)) return input;
  return sharp(input).extract({ left, top, width: w - left - right, height: h - top - bottom }).png({ compressionLevel: 1 }).toBuffer();
}

const used = new Set();
async function one(rel) {
  const original = fs.readFileSync(path.join(ROOT, "public", rel));
  const hash = createHash("sha1").update(RECIPE).update(original).digest("hex").slice(0, 16);
  const base = rel.replace(/\.webp$/, "");
  const input = rel.startsWith("catalog") ? await withoutWhiteEdge(original) : original;
  const { width } = await sharp(input).metadata();
  const widths = [...WIDTHS.filter((w) => w < width - 100), width];
  // average colour, painted behind the photo while it loads
  const { data } = await sharp(input).resize(1, 1, { fit: "cover" }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const hex = [...data.subarray(0, 3)].map((n) => n.toString(16).padStart(2, "0")).join("");
  manifest[`/${rel}`] = `${width}#${hex}`;
  fs.mkdirSync(path.dirname(path.join(OUT, base)), { recursive: true });
  for (const w of widths) {
    for (const fmt of ["avif", "webp"]) {
      const kept = path.join(CACHE, `${hash}-${w}.${fmt}`);
      used.add(path.basename(kept));
      if (!fs.existsSync(kept)) {
        const img = sharp(input).resize({ width: w, withoutEnlargement: true });
        const buf = await (fmt === "avif" ? img.avif({ quality: 52, effort: 2 }) : img.webp({ quality: 74 })).toBuffer();
        fs.writeFileSync(kept, buf);
        made++;
      }
      fs.copyFileSync(kept, path.join(OUT, `${base}-${w}.${fmt}`));
    }
  }
}

const queue = [...files];
const t0 = Date.now();
await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) await one(queue.shift()); }));

// forget sizes of photos that have been replaced or removed
for (const f of fs.readdirSync(CACHE)) if (!used.has(f)) fs.rmSync(path.join(CACHE, f));

const next = JSON.stringify(Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => (a < b ? -1 : 1))), null, 0) + "\n";
if (!fs.existsSync(MANIFEST) || fs.readFileSync(MANIFEST, "utf8") !== next) fs.writeFileSync(MANIFEST, next);
console.log(`photos: ${files.length} originals, ${made} files made, ${((Date.now() - t0) / 1000).toFixed(1)}s`);
