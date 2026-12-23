"use client";
import Link from "next/link";
import { addTransitionType, startTransition, useCallback, useEffect, useMemo, useRef, useState, ViewTransition } from "react";
import { ChevronDown, Search, SlidersHorizontal, X } from "lucide-react";
import { applyFilters, filtersToQuery, NO_FILTERS, PRICE_BANDS, readFilters, SORTS, type GridFilters, type GridItem } from "@/lib/collection";
import { cn } from "@/lib/format";
import { GridView } from "./GridView";

export interface FilterOption {
  value: string;
  label: string;
}
/** `card` is rendered on the server, so every design is in the page's HTML. */
export type BrowserItem = GridItem & { card: React.ReactNode };

export function CollectionBrowser({ items, categories, occasions }: { items: BrowserItem[]; categories: FilterOption[]; occasions: FilterOption[] }) {
  const [f, setF] = useState<GridFilters>(NO_FILTERS);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const typing = useRef<ReturnType<typeof setTimeout>>(undefined);

  // links such as /collection?occasion=Party, and the browser's back button
  useEffect(() => {
    const read = () => {
      const next = readFilters(window.location.search);
      setF(next);
      setQ(next.q);
    };
    read();
    window.addEventListener("popstate", read);
    return () => window.removeEventListener("popstate", read);
  }, []);

  const apply = useCallback((next: GridFilters) => {
    const query = filtersToQuery(next);
    window.history.replaceState(window.history.state, "", `${window.location.pathname}${query ? `?${query}` : ""}`);
    startTransition(() => {
      addTransitionType("filter");
      setF(next);
    });
  }, []);
  const set = (patch: Partial<GridFilters>) => apply({ ...f, ...patch });
  const clear = () => {
    setQ("");
    apply({ ...NO_FILTERS, sort: f.sort });
  };

  const shown = useMemo(() => applyFilters(items, f), [items, f]);
  // only offer choices that lead somewhere
  const prices = useMemo(() => PRICE_BANDS.filter((b) => items.some((i) => i.price >= b.min && i.price <= b.max)), [items]);
  const active = (["category", "occasion", "price", "q"] as const).filter((k) => f[k]);

  const group = (name: "category" | "occasion" | "price", label: string, options: FilterOption[]) => (
    <fieldset className="min-w-0">
      <legend className="eyebrow mb-2.5">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = f[name] === o.value;
          return (
            <button key={o.value} type="button" className={cn("chip min-h-10", on && "chip-active")} aria-pressed={on} onClick={() => set({ [name]: on ? "" : o.value })}>
              {o.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );

  return (
    <>
      <div className="mt-8 space-y-3">
        <div className="flex gap-2">
          <label className="relative min-w-0 flex-1">
            <span className="sr-only">Search designs</span>
            <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted" aria-hidden />
            <input
              className="input rounded-full border-0 bg-surface pl-11"
              type="search"
              enterKeyHint="search"
              placeholder="Search: satin, saree, navy…"
              value={q}
              onChange={(e) => {
                const v = e.target.value;
                setQ(v);
                clearTimeout(typing.current);
                typing.current = setTimeout(() => set({ q: v }), 160);
              }}
            />
          </label>
          <button type="button" className="btn-secondary px-4" aria-expanded={open} aria-controls="collection-filters" onClick={() => setOpen((o) => !o)}>
            <SlidersHorizontal className="size-4" aria-hidden /> Filters{active.length ? ` (${active.length})` : ""}
          </button>
        </div>
        <div id="collection-filters" className="fold" data-open={open || undefined} inert={!open}>
          <div>
            <div className="card grid gap-6 p-5 lg:grid-cols-3">
              {group("category", "Type", categories)}
              {group("occasion", "Occasion", occasions)}
              {group("price", "Starting price (LKR)", prices)}
            </div>
          </div>
        </div>
      </div>
      <GridView
        count={shown.length}
        controls={
          <>
            {active.length > 0 && (
              <button type="button" className="inline-flex min-h-9 items-center gap-1 rounded-full bg-surface px-3 text-[13px] font-medium" onClick={clear}>
                <X className="size-3.5" aria-hidden /> Clear
              </button>
            )}
            <label className="relative">
              <span className="sr-only">Sort designs</span>
              <select className="min-h-9 max-w-[9.5rem] appearance-none truncate rounded-full bg-surface pr-8 pl-3.5 text-[13px] font-medium" value={f.sort} onChange={(e) => set({ sort: e.target.value })}>
                {SORTS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-3.5 -translate-y-1/2 text-muted" aria-hidden />
            </label>
          </>
        }
      >
        {shown.map((i) => (
          <ViewTransition key={i.slug} default="none" enter={{ filter: "tile", default: "none" }} exit={{ filter: "tile", default: "none" }} update={{ filter: "tile", default: "none" }}>
            <div className="flex [&>*]:w-full">{i.card}</div>
          </ViewTransition>
        ))}
      </GridView>
      {!shown.length && (
        <div className="card mt-4 flex flex-col items-center p-10 text-center">
          <p className="text-xl font-semibold tracking-[-0.02em]">No designs match that yet</p>
          <p className="mt-2 max-w-sm text-[15px] leading-6 text-muted">Clear a filter, or send us a photo of what you have in mind and we&apos;ll make it for you.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button type="button" className="btn-secondary" onClick={clear}>
              Clear filters
            </button>
            <Link href="/custom" className="btn-primary">
              Send a custom request
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
