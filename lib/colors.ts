import type { PaletteColor } from "./types";
import { HEX_RE } from "./pricing";

export function colorHex(value: string | undefined, palette: PaletteColor[], fallback = "#cccccc"): string {
  if (!value) return fallback;
  if (HEX_RE.test(value)) return value;
  return palette.find((p) => p.key === value)?.hex ?? fallback;
}

export function colorName(value: string | undefined, palette: PaletteColor[]): string {
  if (!value) return "—";
  if (HEX_RE.test(value)) return `Custom ${value.toUpperCase()}`;
  return palette.find((p) => p.key === value)?.name ?? value;
}


/** Relative luminance (WCAG) of a #rrggbb colour, 0 = black, 1 = white. */
export function luminance(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f((n >> 16) & 255) + 0.7152 * f((n >> 8) & 255) + 0.0722 * f(n & 255);
}

/** CIE Lab, where distance roughly matches how different two colours look. */
function lab(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const x = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047);
  const y = f(0.2126 * r + 0.7152 * g + 0.0722 * b);
  const z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}

/** The palette colour that looks closest to `hex`. */
export function nearestColour(hex: string, palette: PaletteColor[]): PaletteColor | null {
  const a = lab(hex);
  let best: PaletteColor | null = null;
  let dist = Infinity;
  for (const p of palette) {
    if (!HEX_RE.test(p.hex)) continue;
    const b = lab(p.hex);
    const d = (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
    if (d < dist) [best, dist] = [p, d];
  }
  return best;
}
