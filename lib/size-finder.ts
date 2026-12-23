import { sizeChart } from "@/data/size-chart";

type Dim = "bust" | "waist" | "hip";
const DIMS: Dim[] = ["bust", "waist", "hip"];
/** a centimetre over the chart still fits that size */
const GIVE = 1;

export interface SizeSuggestion {
  /** chart size, or null when a measurement is larger than the chart goes */
  size: string | null;
  uk: string | null;
  /** the measurements point to sizes two or more apart */
  mixed: boolean;
}

/** Nearest chart size for body measurements in cm. The largest measurement decides, because a dress can be taken in. */
export function suggestSize(m: Partial<Record<Dim, number | null>>): SizeSuggestion | null {
  const idx = DIMS.flatMap((d) => {
    const v = m[d];
    if (!v || v < 40) return [];
    const i = sizeChart.findIndex((r) => r[d] + GIVE >= v);
    return [i === -1 ? sizeChart.length : i];
  });
  if (!idx.length) return null;
  const max = Math.max(...idx);
  const row = sizeChart[max];
  return { size: row?.size ?? null, uk: row?.uk ?? null, mixed: max - Math.min(...idx) >= 2 };
}

export const cmToIn = (cm: number) => Math.round((cm / 2.54) * 10) / 10;
export const inToCm = (inch: number) => Math.round(inch * 2.54 * 10) / 10;
