// Filter rules for the collection grid. Pure, so the page can filter instantly in the browser.
export interface GridItem {
  slug: string;
  category: string;
  occasions: string[];
  price: number;
  /** lower-case text the search box looks through */
  text: string;
}

export const PRICE_BANDS = [
  { value: "under-5k", label: "Under 5,000", min: 0, max: 4999 },
  { value: "5k-10k", label: "5,000 – 10,000", min: 5000, max: 10000 },
  { value: "10k-20k", label: "10,000 – 20,000", min: 10001, max: 20000 },
  { value: "20k-plus", label: "Over 20,000", min: 20001, max: Infinity },
];
export const SORTS = [
  { value: "", label: "Featured" },
  { value: "price-low", label: "Price: low to high" },
  { value: "price-high", label: "Price: high to low" },
];

export interface GridFilters {
  category: string;
  occasion: string;
  price: string;
  q: string;
  sort: string;
}
export const NO_FILTERS: GridFilters = { category: "", occasion: "", price: "", q: "", sort: "" };

export function readFilters(search: string): GridFilters {
  const p = new URLSearchParams(search);
  const get = (k: string) => (p.get(k) ?? "").slice(0, 80);
  return { category: get("category"), occasion: get("occasion"), price: get("price"), q: get("q"), sort: get("sort") };
}

export function filtersToQuery(f: GridFilters): string {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(f)) if (v.trim()) p.set(k, v.trim());
  return p.toString();
}

export function applyFilters<T extends GridItem>(items: T[], f: GridFilters): T[] {
  const band = PRICE_BANDS.find((b) => b.value === f.price);
  const words = f.q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const out = items.filter(
    (i) => (!f.category || i.category === f.category) && (!f.occasion || i.occasions.includes(f.occasion)) && (!band || (i.price >= band.min && i.price <= band.max)) && words.every((w) => i.text.includes(w)),
  );
  if (f.sort === "price-low") out.sort((a, b) => a.price - b.price);
  if (f.sort === "price-high") out.sort((a, b) => b.price - a.price);
  return out;
}
