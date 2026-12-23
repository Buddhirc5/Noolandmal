import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { landings } from "@/data/landings";
import { guides } from "@/data/guides";
import { designs } from "@/data/seed";
import { nearestColour } from "@/lib/colors";
import { suggestedPlan } from "@/lib/plan";
import { cmToIn, inToCm, suggestSize } from "@/lib/size-finder";
import { sizeChart } from "@/data/size-chart";
import type { PaletteColor } from "@/lib/types";

const swatch = (key: string, hex: string) => ({ id: key, key, name: key, hex, sort: 0, active: true }) as PaletteColor;

describe("size finder", () => {
  it("returns each chart row's own size", () => {
    for (const r of sizeChart) expect(suggestSize(r)?.size).toBe(r.size);
  });
  it("lets the largest measurement decide and flags a wide spread", () => {
    const small = sizeChart[1];
    const large = sizeChart[4];
    expect(suggestSize({ bust: small.bust, waist: small.waist, hip: large.hip })).toMatchObject({ size: large.size, mixed: true });
  });
  it("handles nothing typed, one number, and numbers beyond the chart", () => {
    expect(suggestSize({})).toBeNull();
    expect(suggestSize({ bust: 9 })).toBeNull();
    expect(suggestSize({ waist: sizeChart[2].waist })?.size).toBe(sizeChart[2].size);
    expect(suggestSize({ bust: 180 })?.size).toBeNull();
  });
  it("converts inches and back", () => {
    expect(inToCm(36)).toBe(91.4);
    expect(cmToIn(91.4)).toBe(36);
  });
});

describe("colour match", () => {
  it("finds the closest looking colour", () => {
    const palette = [swatch("black", "#111111"), swatch("pink", "#ce117d"), swatch("mauve", "#b48ea6"), swatch("navy", "#1b2a4a")];
    expect(nearestColour("#d02080", palette)?.key).toBe("pink");
    expect(nearestColour("#20304f", palette)?.key).toBe("navy");
    expect(nearestColour("#ffffff", [])).toBeNull();
  });
});

describe("suggested plan", () => {
  const today = new Date(2026, 11, 1, 15);
  it("works back from the date with room to spare", () => {
    const p = suggestedPlan(today, "2027-02-01")!;
    expect(p.map((s) => s.now)).toEqual([false, false, false, false]);
    expect(p.every((s, i) => !i || s.date >= p[i - 1].date)).toBe(true);
    expect(p[3].date.getDate()).toBe(30);
  });
  it("marks overdue steps as now and stays in order when time is short", () => {
    const p = suggestedPlan(today, "2026-12-12")!;
    expect(p[0].now).toBe(true);
    expect(p[3].now).toBe(false);
    expect(p.every((s, i) => !i || s.date >= p[i - 1].date)).toBe(true);
  });
  it("offers no plan under a week or for a bad date", () => {
    expect(suggestedPlan(today, "2026-12-05")).toBeNull();
    expect(suggestedPlan(today, "nonsense")).toBeNull();
  });
});

describe("search pages", () => {
  const published = designs.filter((d) => d.published);
  it("every occasion page has at least three designs, a short title and description", () => {
    for (const l of landings) {
      expect(published.filter(l.match).length, l.slug).toBeGreaterThanOrEqual(3);
      expect(l.title.length, l.slug).toBeLessThanOrEqual(60);
      expect(l.description.length, l.slug).toBeLessThanOrEqual(165);
    }
  });
  it("links only to guides and designs that exist", () => {
    const g = new Set(guides.map((x) => x.slug));
    const d = new Set(published.map((x) => x.slug));
    for (const l of landings) for (const s of l.guides) expect(g.has(s), `${l.slug} → ${s}`).toBe(true);
    for (const x of guides) for (const s of x.designs) expect(d.has(s), `${x.slug} → ${s}`).toBe(true);
  });
});

describe("photos", () => {
  it("every photo named in the guides and designs exists", () => {
    const all = [...guides.map((g) => g.image.src), ...designs.filter((d) => d.published).flatMap((d) => [...d.images, ...Object.values(d.color_images).flat(), ...d.versions.flatMap((v) => v.images)])];
    for (const f of all) expect(existsSync(`public${f}`), f).toBe(true);
  });
});
