// Small things remembered on the customer's own phone (never sent to the server).
export function readLocal<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}
export function writeLocal(key: string, value: unknown) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

export const DEVICE_KEYS = { recent: "nm_recent", measurements: "nm_measurements", me: "nm_me", draft: (slug: string) => `nm_draft_${slug}` };

export interface RecentDesign {
  slug: string;
  name: string;
  image: string | null;
  price: number;
}
export function rememberDesign(d: RecentDesign) {
  const list = (readLocal<RecentDesign[]>(DEVICE_KEYS.recent) ?? []).filter((x) => x?.slug && x.slug !== d.slug);
  writeLocal(DEVICE_KEYS.recent, [d, ...list].slice(0, 9));
}
