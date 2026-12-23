import type { Design } from "./types";

/** Designs a customer looking at `d` would also consider: same kind, shared occasions, similar price. */
export function relatedDesigns(d: Design, all: Design[], n: number): Design[] {
  const score = (x: Design) => (x.category === d.category ? 2 : 0) + x.occasions.filter((o) => d.occasions.includes(o)).length * 1.5 - Math.abs(Math.log(x.base_price / d.base_price));
  return all
    .filter((x) => x.id !== d.id && x.images.length)
    .map((x) => ({ x, s: score(x) }))
    .sort((a, b) => b.s - a.s)
    .slice(0, n)
    .map((r) => r.x);
}
