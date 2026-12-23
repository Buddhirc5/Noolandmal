"use client";
import { Photo } from "@/components/ui/Photo";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState, ViewTransition } from "react";
import { Check, Minus, Plus } from "lucide-react";
import { MeasureInputs, SizeResult } from "./MeasureInputs";
import { HeartButton } from "@/components/wishlist/HeartButton";
import { DateField } from "@/components/ui/DateField";
import { SwipeGallery } from "@/components/ui/PhotoViewer";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { computePrice, conflictReason, estimateReadyDate, isCustomColor, toggleOption } from "@/lib/pricing";
import { colorHex, colorName, luminance } from "@/lib/colors";
import { decodeSelections, encodeSelections } from "@/lib/selections";
import { DEVICE_KEYS, readLocal, rememberDesign, writeLocal } from "@/lib/device-store";
import { suggestedPlan } from "@/lib/plan";
import { warmPhoto } from "@/lib/photo-src";
import { HERO_SIZES } from "@/lib/photo-sizes";
import { formatDate, toISODate, cn } from "@/lib/format";
import { sizeChart } from "@/data/size-chart";
import { features } from "@/config/site";
import { colourPhotosFor, photosFor } from "@/lib/photos";
import type { Catalog, DesignBundle, Measurements, Selections } from "@/lib/types";

// opened by a tap, so they are not part of the page's first download
const QuoteDialog = dynamic(() => import("./QuoteDialog").then((m) => m.QuoteDialog));
const CompareColours = dynamic(() => import("./CompareColours").then((m) => m.CompareColours));
const MatchColour = dynamic(() => import("./MatchColour").then((m) => m.MatchColour));

interface Draft {
  query: string;
  notes: string;
  measurements: Measurements | null;
}

export interface CustomiserProps {
  bundle: DesignBundle;
  catalog: Catalog;
  initial: Selections;
  queueWeeks: number;
  /** when the page was made; keeps dates identical until the browser takes over */
  now: string;
  savedCode?: string;
  syncUrl?: boolean;
}

export function Customiser({ bundle, catalog, initial, queueWeeks, now, savedCode, syncUrl = true }: CustomiserProps) {
  const { design, regions } = bundle;
  const [sel, setSelRaw] = useState<Selections>(initial);
  const [past, setPast] = useState<Selections[]>([]);
  const [photo, setPhoto] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [dialog, setDialog] = useState<"quote" | "compare" | "match" | null>(null);
  // dialogs stay mounted once opened so they can animate shut
  const [used, setUsed] = useState({ quote: false, compare: false, match: false });
  const openDialog = (d: "quote" | "compare" | "match") => {
    setUsed((u) => ({ ...u, [d]: true }));
    setDialog(d);
  };
  const [matchFor, setMatchFor] = useState<string | null>(null);
  const [today, setToday] = useState(() => new Date(now));
  useEffect(() => setToday(new Date()), []);

  const selRef = useRef(sel);
  selRef.current = sel;
  const lastEdit = useRef({ kind: "", at: 0 });
  /** Every change goes through here so it can be undone. Rapid edits of the same `kind` (typing, dragging) count as one. */
  const setSel = useCallback((fn: (s: Selections) => Selections, kind = "") => {
    const t = Date.now();
    const same = kind !== "" && kind === lastEdit.current.kind && t - lastEdit.current.at < 1500;
    lastEdit.current = { kind, at: t };
    const before = selRef.current;
    if (!same) setPast((p) => [...p.slice(-19), before]);
    setSelRaw(fn);
  }, []);
  const undo = () => {
    const last = past[past.length - 1];
    if (!last) return;
    setPast((p) => p.slice(0, -1));
    lastEdit.current = { kind: "", at: 0 };
    setSelRaw(last);
  };
  const changed = useMemo(() => JSON.stringify(sel) !== JSON.stringify(initial), [sel, initial]);

  // A shared link carries its choices in the address; otherwise offer what was left unfinished last time.
  useEffect(() => {
    if (!syncUrl) return;
    const params = new URLSearchParams(window.location.search);
    if (["c", "v", "s", "q", "n"].some((k) => params.has(k))) {
      setSelRaw({ ...decodeSelections(params, initial), fabric: initial.fabric });
      return;
    }
    const d = readLocal<Draft>(DEVICE_KEYS.draft(design.slug));
    if (d?.query !== undefined) setDraft(d);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => rememberDesign({ slug: design.slug, name: design.name, image: design.images[0] ?? null, price: design.base_price }), [design]);

  const price = useMemo(() => computePrice(catalog, design, sel, today), [catalog, design, sel, today]);
  const fabric = catalog.fabrics.find((f) => f.key === sel.fabric);
  const optionByKey = useMemo(() => new Map(catalog.options.map((o) => [o.key, o])), [catalog.options]);
  const groups = features.addons ? catalog.groups.filter((g) => design.addon_groups.includes(g.key)) : [];
  const gallery = photosFor(bundle, sel);
  // the new colour's photo is loaded before it is shown, so there is never a grey flash
  const [images, setImages] = useState(gallery.images);
  useEffect(() => {
    let live = true;
    const wait = new Promise<void>((ok) => setTimeout(ok, 1500));
    void Promise.race([warmPhoto(gallery.images[0], HERO_SIZES), wait]).then(() => {
      if (!live) return;
      setImages((cur) => (cur.join() === gallery.images.join() ? cur : gallery.images));
    });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gallery.key]);
  const current = images[Math.min(photo, images.length - 1)];
  const primaryRegion = regions.find((r) => r.key === gallery.primary);
  const colourDiffers = !gallery.exact && primaryRegion && sel.colors[primaryRegion.key] !== primaryRegion.default_color;

  useEffect(() => setPhoto(0), [images]);

  // keep the address shareable, and keep unfinished work on this phone
  const wrote = useRef(false);
  useEffect(() => {
    if (!syncUrl || (!changed && !wrote.current)) return;
    const id = setTimeout(() => {
      wrote.current = true;
      const query = encodeSelections(sel).toString();
      const plain = query === encodeSelections(initial).toString();
      window.history.replaceState(window.history.state, "", `${window.location.pathname}${plain ? "" : `?${query}`}`);
      writeLocal(DEVICE_KEYS.draft(design.slug), changed ? ({ query, notes: sel.notes, measurements: sel.measurements } satisfies Draft) : null);
      if (sel.measurements) writeLocal(DEVICE_KEYS.measurements, sel.measurements);
    }, 250);
    return () => clearTimeout(id);
  }, [sel, syncUrl, changed, initial, design.slug]);

  useEffect(() => {
    if (!notice) return;
    const id = setTimeout(() => setNotice(null), 6000);
    return () => clearTimeout(id);
  }, [notice]);

  const colourSet = colourPhotosFor(bundle, sel.version);
  const photographed = Object.entries(colourSet).filter(([k, v]) => v.length && catalog.palette.some((p) => p.key === k && p.active) && (!fabric?.available_colors || fabric.available_colors.includes(k)));
  const setColour = (region: string, key: string, kind = "") => setSel((s) => ({ ...s, colors: { ...s.colors, [region]: key } }), kind);
  const warmColour = (key: string) => void warmPhoto(colourSet[key]?.[0], HERO_SIZES);
  const mainColour = primaryRegion ? sel.colors[primaryRegion.key] : undefined;
  const mixed = regions.length > 1 && regions.some((r) => sel.colors[r.key] !== mainColour);
  const plan = sel.neededBy ? suggestedPlan(today, sel.neededBy) : null;

  const shareLook = async () => {
    const url = `${window.location.origin}/collection/${design.slug}?${encodeSelections({ ...sel, neededBy: null })}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: `${design.name} · Nool & Mal`, text: `What do you think of this in ${colorName(mainColour, catalog.palette)}?`, url });
      } catch {}
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setNotice("Link copied. Anyone who opens it sees your colours.");
    } catch {}
  };

  const available = (key: string) => !fabric?.available_colors || fabric.available_colors.includes(key);


  const minDate = toISODate(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1));
  // most pieces take 1–3 weeks: earliest is the standard lead, latest two weeks after
  const readyFrom = estimateReadyDate(today, catalog.settings.standard_lead_days, queueWeeks);
  const readyTo = estimateReadyDate(today, catalog.settings.standard_lead_days + 14, queueWeeks);
  const versionName = sel.version ? design.versions.find((v) => v.key === sel.version)?.name : null;
  const wish = {
    id: [design.slug, sel.version ?? "", primaryRegion ? sel.colors[primaryRegion.key] : ""].join("|"),
    slug: design.slug,
    name: design.name,
    image: images[0] ?? null,
    query: encodeSelections({ ...sel, notes: "", neededBy: null }).toString(),
    detail: [versionName, primaryRegion ? colorName(sel.colors[primaryRegion.key], catalog.palette) : null, fabric?.name].filter(Boolean).join(" · "),
    price: price.unit,
  };

  return (
    <div className="pb-28 lg:pb-16">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-14">
        {/* GALLERY */}
        <div className="min-w-0 lg:sticky lg:top-28 lg:self-start">
          {current ? (
            <ViewTransition name={`photo-${design.slug}`} share="photo-morph" default="none">
              <div>
                <SwipeGallery images={images} alt={`${design.name}${gallery.exact && mainColour ? ` in ${colorName(mainColour, catalog.palette)}` : ""}`} index={Math.min(photo, images.length - 1)} onIndex={setPhoto} />
              </div>
            </ViewTransition>
          ) : (
            <div className="aspect-[4/5] rounded-[32px] bg-surface" />
          )}
          {images.length > 1 && (
            <div className="mt-3 flex gap-2.5 overflow-x-auto p-1 [scrollbar-width:none]" role="group" aria-label="Choose a photo">
              {images.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  aria-pressed={photo === i}
                  aria-label={`Photo ${i + 1}`}
                  onClick={() => setPhoto(i)}
                  className={cn("relative h-24 w-[76px] shrink-0 overflow-hidden rounded-[18px] bg-surface transition-opacity", photo === i ? "ring-2 ring-ink ring-offset-2" : "opacity-70 hover:opacity-100")}
                >
                  <Photo src={src} alt="" sizes="76px" className="object-cover" />
                </button>
              ))}
            </div>
          )}
          {colourDiffers && primaryRegion && (
            <p className="mt-3 text-[13px] leading-5 text-muted">
              Photos show {colorName(primaryRegion.default_color, catalog.palette)}. Yours will be made in {colorName(sel.colors[primaryRegion.key], catalog.palette)} — we share real fabric swatches on WhatsApp before cutting.
            </p>
          )}
        </div>

        {/* DETAILS */}
        <div className="min-w-0">
          {savedCode && (
            <div className="mb-6 rounded-[20px] bg-surface px-5 py-4 text-sm text-ink">
              Saved design <b className="font-semibold">{savedCode}</b>. Changing anything creates a new code when you request a quote.
            </div>
          )}
          <p className="eyebrow">{design.category.replace("-", " ")}</p>
          <h1 className="h-display mt-3 text-[2.4rem] leading-[1.05] sm:text-5xl">{design.name}</h1>
          <p className="mt-4 text-[16px] leading-7 text-muted">{design.description}</p>
          {fabric && (
            <p className="mt-3 text-[14px] text-ink">
              Made in <b className="font-semibold">{fabric.name.toLowerCase()}</b>
              <span className="text-muted"> — {fabric.note.replace(/\.$/, "")}.</span>
            </p>
          )}

          <div className="mt-6 rounded-[24px] bg-surface p-5">
            <p className="text-[13px] text-muted">Starting price</p>
            <p className="mt-1 text-[1.9rem] leading-tight font-semibold tracking-[-0.02em] text-ink" aria-live="polite">
              LKR <AnimatedNumber value={price.total} />
            </p>
            <p className="mt-2 text-[13px] leading-5 text-muted">
              Choose a colour at no extra cost. Extra details and your date are agreed on WhatsApp, then we send your final quotation.
            </p>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="chip min-h-10" onClick={shareLook}>
              Ask a friend
            </button>
            {past.length > 0 && (
              <button type="button" className="chip min-h-10 animate-[fade-in_200ms_ease-out]" onClick={undo}>
                Undo
              </button>
            )}
            {changed && !savedCode && (
              <button type="button" className="chip min-h-10 animate-[fade-in_200ms_ease-out]" onClick={() => setSel(() => initial)}>
                Start over
              </button>
            )}
          </div>

          {draft && !changed && (
            <div className="animate-page-in mt-5 flex items-center gap-3 rounded-[20px] bg-gold-50 py-3 pr-3 pl-5">
              <p className="min-w-0 flex-1 text-[14px] leading-5">Your last choices for this design are saved on this phone.</p>
              <button
                type="button"
                className="btn-primary min-h-10 px-4"
                onClick={() => {
                  setSel(() => ({ ...decodeSelections(new URLSearchParams(draft.query), initial), fabric: initial.fabric, notes: String(draft.notes ?? "").slice(0, 1000), measurements: draft.measurements ?? null }));
                  setDraft(null);
                }}
              >
                Continue
              </button>
            </div>
          )}

          {notice && (
            <p role="status" className="mt-5 rounded-[18px] bg-gold-50 px-4 py-3 text-sm text-ink">
              {notice}
            </p>
          )}

          {/* Version — photographed variations, chosen by photo */}
          {design.versions.length > 0 && (
            <Group title="Version">
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-4" role="radiogroup" aria-label="Version">
                {[{ key: null as string | null, name: "As shown", price: 0, images: design.images }, ...design.versions].map((v) => {
                  const on = sel.version === v.key;
                  return (
                    <button
                      key={v.key ?? "default"}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onPointerEnter={() => void warmPhoto(v.images[0], HERO_SIZES)}
                      onClick={() => setSel((s) => ({ ...s, version: v.key }))}
                      className="group text-left transition-transform active:scale-[0.97]"
                    >
                      <span className={cn("relative block aspect-[4/5] overflow-hidden rounded-[18px] bg-surface transition-[box-shadow,transform] duration-300 group-hover:-translate-y-0.5", on ? "ring-2 ring-ink ring-offset-2" : "ring-1 ring-black/5")}>
                        {v.images[0] && <Photo src={v.images[0]} alt="" sizes="120px" className="object-cover" />}
                      </span>
                      <span className="mt-2 block text-[13px] leading-tight font-medium text-ink">{v.name}</span>
                      <span className="block text-[12px] text-muted">{v.price ? `${v.price > 0 ? "+" : "−"}${Math.abs(v.price).toLocaleString("en-LK")}` : "Included"}</span>
                    </button>
                  );
                })}
              </div>
            </Group>
          )}

          {/* Colour */}
          <Group title="Colour">
            {photographed.length > 0 && primaryRegion && (
              <div className="mb-6">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <p className="text-[15px] text-muted">Photographed in</p>
                  {photographed.length > 1 && (
                    <button type="button" className="-my-2 min-h-11 text-[14px] font-medium text-pink underline-offset-4 hover:underline" onClick={() => openDialog("compare")}>
                      Compare all {photographed.length}
                    </button>
                  )}
                </div>
                <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pt-1 pb-1 [scrollbar-width:none]" role="radiogroup" aria-label="Colours with photos">
                  {photographed.map(([key, photos]) => {
                    const on = sel.colors[primaryRegion.key] === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        onPointerEnter={() => warmColour(key)}
                        onClick={() => setColour(primaryRegion.key, key)}
                        className="group w-[76px] shrink-0 text-left transition-transform active:scale-[0.97]"
                      >
                        <span className={cn("relative block aspect-[3/4] overflow-hidden rounded-[16px] bg-surface transition-transform duration-300 group-hover:-translate-y-0.5", on ? "ring-2 ring-ink ring-offset-2" : "ring-1 ring-black/5")}>
                          <Photo src={photos[0]} alt="" sizes="76px" className="object-cover" />
                        </span>
                        <span className="mt-1.5 flex items-center gap-1.5 text-[12px] leading-tight text-ink">
                          <span className="size-2.5 shrink-0 rounded-full ring-1 ring-black/10" style={{ background: colorHex(key, catalog.palette) }} />
                          <span className="truncate">{colorName(key, catalog.palette)}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            {regions.map((r) => {
              const v = sel.colors[r.key];
              const custom = v && isCustomColor(v);
              return (
                <fieldset key={r.key} className="mb-6 last:mb-0">
                  <legend className="mb-3 flex w-full items-baseline justify-between gap-3 text-[15px]">
                    <span className="text-muted">{r.label}</span>
                    <span className="font-medium text-ink">{colorName(v, catalog.palette)}</span>
                  </legend>
                  <div className="flex flex-wrap gap-2.5">
                    {catalog.palette
                      .filter((c) => c.active && available(c.key))
                      .map((c) => {
                        const on = v === c.key;
                        return (
                          <button
                            key={c.key}
                            type="button"
                            aria-pressed={on}
                            aria-label={c.name}
                            title={c.name}
                            onPointerEnter={r.key === primaryRegion?.key ? () => warmColour(c.key) : undefined}
                            onClick={() => setColour(r.key, c.key)}
                            className={cn("relative size-10 rounded-full ring-1 ring-black/10 transition-transform active:scale-95", on && "ring-2 ring-ink ring-offset-[3px] ring-offset-paper")}
                            style={{ background: c.hex }}
                          >
                            {on && <Check className={cn("absolute inset-0 m-auto size-4", luminance(c.hex) > 0.45 ? "text-ink" : "text-white")} strokeWidth={2.5} aria-hidden />}
                            {r.key === primaryRegion?.key && colourSet[c.key]?.length ? (
                              <span className="absolute -right-0.5 -bottom-0.5 size-3 rounded-full border-2 border-paper bg-pink" title="Photo available" />
                            ) : null}
                          </button>
                        );
                      })}
                    <label
                      className={cn("relative flex size-10 cursor-pointer items-center justify-center rounded-full bg-[conic-gradient(#e46,#eb4,#5c7,#4bd,#57e,#c5e,#e46)] ring-1 ring-black/10", custom && "ring-2 ring-ink ring-offset-[3px]")}
                      title="Custom colour"
                    >
                      <span className="sr-only">Custom colour for {r.label}</span>
                      <input type="color" className="absolute inset-0 cursor-pointer opacity-0" value={custom ? v : colorHex(v, catalog.palette)} onChange={(e) => setColour(r.key, e.target.value.toLowerCase(), `wheel-${r.key}`)} />
                      {custom && <span className="size-6 rounded-full border-2 border-white" style={{ background: v }} />}
                    </label>
                    <button
                      type="button"
                      className="chip min-h-10"
                      onClick={() => {
                        setMatchFor(r.key);
                        openDialog("match");
                      }}
                    >
                      Match a photo<span className="sr-only"> for {r.label}</span>
                    </button>
                  </div>
                </fieldset>
              );
            })}
            {mixed && mainColour && (
              <button type="button" className="chip mb-4 min-h-10" onClick={() => setSel((s) => ({ ...s, colors: Object.fromEntries(regions.map((r) => [r.key, mainColour])) }))}>
                <span className="size-3.5 rounded-full ring-1 ring-black/10" style={{ background: colorHex(mainColour, catalog.palette) }} aria-hidden />
                Use {colorName(mainColour, catalog.palette)} for every part
              </button>
            )}
            {photographed.length > 0 && <p className="mb-2 flex items-center gap-1.5 text-[13px] text-muted"><span className="size-2.5 rounded-full bg-pink" /> Pink dot: we have a photo in this colour.</p>}
            <p className="text-[13px] leading-5 text-muted">Any colour, no extra cost — use the colour wheel for an exact shade. We confirm the fabric is available in your colour before sending the quotation.</p>
          </Group>

          {/* Add-ons (switched off until a later update) */}
          {groups.length > 0 && (
            <Group title="Details">
              <div className="space-y-6">
                {groups.map((g) => {
                  const opts = catalog.options.filter((o) => o.group_key === g.key && o.active);
                  return (
                    <fieldset key={g.key}>
                      <legend className="mb-3 text-[15px] text-muted">{g.name}</legend>
                      <div className="flex flex-wrap gap-2">
                        {opts.map((o) => {
                          const on = sel.options.includes(o.key);
                          const reason = on ? null : conflictReason(o.key, sel.options.filter((k) => optionByKey.get(k)?.group_key !== g.key || g.selection === "multi"), catalog.rules);
                          const amount = o.price_type === "per_metre" ? Math.round(o.price * design.fabric_metres) : o.price;
                          return (
                            <button key={o.key} type="button" aria-pressed={on} disabled={Boolean(reason)} title={reason ?? undefined} onClick={() => setSel((s) => ({ ...s, options: toggleOption(catalog, s.options, o.key) }))} className={cn("chip min-h-11 disabled:opacity-40", o.image_url && "py-1 pl-1", on && "chip-active")}>
                              {o.image_url && (
                                <span className="relative size-9 shrink-0 overflow-hidden rounded-full bg-surface">
                                  <Photo src={o.image_url} alt="" sizes="36px" className="object-cover" />
                                </span>
                              )}
                              {o.name}
                              {amount !== 0 && <span className={cn("text-xs", on ? "text-white/70" : "text-muted")}>{amount > 0 ? `+${amount.toLocaleString("en-LK")}` : amount.toLocaleString("en-LK")}</span>}
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>
                  );
                })}
              </div>
            </Group>
          )}

          {/* Measurements */}
          <Group title="Measurements" action={<Link href="/size-guide" target="_blank" className="text-[14px] font-medium text-pink underline-offset-4 hover:underline">Size chart</Link>}>
            <div className="overflow-hidden rounded-[22px] bg-surface" role="radiogroup" aria-label="Measurements">
              {catalog.sizes.map((o, i) => {
                const on = sel.size === o.key;
                return (
                  <button
                    key={o.key}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => setSel((x) => ({ ...x, size: o.key, measurements: o.key === "own" ? (x.measurements ?? savedMeasurements()) : x.measurements }))}
                    className={cn("flex w-full items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-surface-2", i > 0 && "border-t border-black/5")}
                  >
                    <span className={cn("flex size-6 shrink-0 items-center justify-center rounded-full border-2", on ? "border-ink bg-ink" : "border-ink/25")}>{on && <span className="size-2 rounded-full bg-white" />}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15px] font-medium text-ink">{o.label}</span>
                      {o.note && <span className="block text-[13px] leading-5 text-muted">{o.note}</span>}
                    </span>
                  </button>
                );
              })}
            </div>
            {sel.size === "own" && <OwnMeasurements value={sel.measurements} onChange={(m) => setSel((x) => ({ ...x, measurements: m }), "measurements")} />}
            <p className="mt-3 text-[13px] leading-5 text-muted">Once we&apos;ve measured you, we keep your measurements on file — for your next order, just message us on WhatsApp.</p>
          </Group>

          {/* Quantity & date */}
          <Group title="Quantity and date">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex items-center justify-between rounded-[18px] bg-surface py-2 pr-2 pl-4">
                <span className="text-[15px] text-ink" id="qty-label">
                  Quantity
                </span>
                <div className="flex items-center gap-1" role="group" aria-labelledby="qty-label">
                  <button type="button" className="flex size-11 items-center justify-center rounded-full bg-paper text-ink disabled:opacity-35" aria-label="Decrease quantity" disabled={sel.qty <= 1} onClick={() => setSel((s) => ({ ...s, qty: s.qty - 1 }))}>
                    <Minus className="size-4" aria-hidden />
                  </button>
                  <span className="w-8 text-center text-[16px] font-medium tabular-nums" aria-live="polite">
                    {sel.qty}
                  </span>
                  <button type="button" className="flex size-11 items-center justify-center rounded-full bg-paper text-ink disabled:opacity-35" aria-label="Increase quantity" disabled={sel.qty >= catalog.settings.max_quantity} onClick={() => setSel((s) => ({ ...s, qty: s.qty + 1 }))}>
                    <Plus className="size-4" aria-hidden />
                  </button>
                </div>
              </div>
              <div className="flex items-center justify-between gap-3 rounded-[18px] bg-surface py-2 pr-3 pl-4">
                <label htmlFor="needed-by" className="shrink-0 text-[15px] text-ink">
                  Needed by
                </label>
                <DateField id="needed-by" className="min-w-0 flex-1" min={minDate} value={sel.neededBy} onChange={(v) => setSel((s) => ({ ...s, neededBy: v }))} />
              </div>
            </div>
            {plan && (
              <ol className="animate-page-in mt-4 rounded-[22px] bg-surface p-5" aria-label="Suggested plan">
                {plan.map((p, i) => (
                  <li key={p.title} className="relative flex gap-4 pb-4 last:pb-0">
                    {i < plan.length - 1 && <span className="absolute top-3 bottom-[-6px] left-[4.5px] w-px bg-ink/15" aria-hidden />}
                    <span className={cn("relative mt-1.5 size-2.5 shrink-0 rounded-full", p.now ? "bg-pink" : "bg-ink")} aria-hidden />
                    <span className="flex min-w-0 flex-1 flex-wrap justify-between gap-x-3 text-[14px] leading-6">
                      <span>{p.title}</span>
                      <span className={cn("font-medium", p.now && "text-pink")}>{p.now ? "Now" : `by ${formatDate(p.date, { day: "numeric", month: "short" })}`}</span>
                    </span>
                  </li>
                ))}
              </ol>
            )}
            <p className="mt-3 text-[13px] leading-5 text-muted" suppressHydrationWarning>
              {plan ? "A guide only: we confirm the real dates with you on WhatsApp. " : ""}Most pieces take 1–3 weeks, so usually ready between {formatDate(readyFrom)} and {formatDate(readyTo)}. Detailed patterns can take 3–6 weeks.
              {price.tooSoon
                ? " That date is very close — we'll confirm on WhatsApp whether it's possible."
                : price.rush
                  ? " A rush date may cost extra — we'll confirm in your quotation."
                  : ""}
            </p>
          </Group>

          {/* Notes */}
          <Group title="Notes">
            <label htmlFor="notes" className="sr-only">
              Special requests
            </label>
            <textarea id="notes" rows={3} maxLength={1000} className="input min-h-28 rounded-[18px] border-0 bg-surface" placeholder="Anything we should know — a slit, a modest neckline, matching a saree…" value={sel.notes} onChange={(e) => {
                const notes = e.target.value;
                setSel((s) => ({ ...s, notes }), "notes");
              }} />
          </Group>

          <div className="mt-10 hidden gap-3 lg:flex">
            <button type="button" className="btn-primary h-14 flex-1 text-[16px]" onPointerEnter={() => void import("./QuoteDialog")} onClick={() => openDialog("quote")}>
              Get my quote
            </button>
            <HeartButton item={wish} label />
          </div>
          <p className="mt-3 hidden text-center text-[13px] text-muted lg:block">You&apos;ll get a design code to send us on WhatsApp.</p>
        </div>
      </div>

      {/* Mobile bottom bar */}
      <div className="fixed inset-x-3 bottom-3 z-30 rounded-[24px] bg-green-900/95 text-white shadow-[0_16px_40px_-12px_rgb(0_0_0/0.45)] backdrop-blur lg:hidden">
        <div className="flex items-center gap-3 py-2.5 pr-2.5 pl-5">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] text-white/65">Starting price</p>
            <p className="truncate text-[17px] font-semibold tabular-nums">
              LKR <AnimatedNumber value={price.total} />
            </p>
          </div>
          <HeartButton item={wish} className="size-12 shrink-0 bg-white/10 shadow-none [&_svg]:text-white" />
          <button type="button" className="btn h-12 shrink-0 bg-white px-6 text-ink hover:bg-ivory" onClick={() => openDialog("quote")}>
            Get quote
          </button>
        </div>
      </div>

      {used.quote && <QuoteDialog open={dialog === "quote"} onClose={() => setDialog(null)} bundle={bundle} catalog={catalog} selections={sel} price={price} photo={images[0] ?? null} />}
      {used.compare && primaryRegion && (
        <CompareColours
          open={dialog === "compare"}
          onClose={() => setDialog(null)}
          items={photographed.map(([key, photos]) => ({ key, name: colorName(key, catalog.palette), hex: colorHex(key, catalog.palette), src: photos[0] }))}
          selected={sel.colors[primaryRegion.key]}
          onPick={(key) => {
            setColour(primaryRegion.key, key);
            setDialog(null);
          }}
        />
      )}
      {used.match && (
        <MatchColour
          open={dialog === "match"}
          onClose={() => setDialog(null)}
          palette={catalog.palette.filter((c) => c.active && available(c.key))}
          onPick={(value) => {
            if (matchFor) setColour(matchFor, value);
            setDialog(null);
          }}
        />
      )}
    </div>
  );
}

function Group({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  const id = `g-${title.toLowerCase().replace(/\W+/g, "-")}`;
  return (
    <section className="mt-9" aria-labelledby={id}>
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <h2 id={id} className="text-[19px] font-semibold tracking-[-0.01em] text-ink">
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

const emptyMeasurements: Measurements = { chart: null, bust: null, waist: null, hip: null, length: null };

/** Numbers typed earlier on this phone (size guide or another design). */
function savedMeasurements(): Measurements | null {
  const m = readLocal<Partial<Measurements>>(DEVICE_KEYS.measurements);
  if (!m) return null;
  const num = (v: unknown) => (typeof v === "number" && v >= 20 && v <= 250 ? v : null);
  return { chart: sizeChart.some((r) => r.size === m.chart) ? m.chart! : null, bust: num(m.bust), waist: num(m.waist), hip: num(m.hip), length: num(m.length) };
}

function OwnMeasurements({ value, onChange }: { value: Measurements | null; onChange: (m: Measurements) => void }) {
  const m = value ?? emptyMeasurements;
  return (
    <div className="mt-4 rounded-[22px] bg-surface p-5">
      <p className="text-[15px] font-medium text-ink">Your size from the chart</p>
      <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-7" role="radiogroup" aria-label="Chart size">
        {sizeChart.map((r) => {
          const on = m.chart === r.size;
          return (
            <button
              key={r.size}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange({ ...m, chart: on ? null : r.size })}
              className={cn("min-h-11 rounded-[14px] text-[14px] font-medium transition-colors", on ? "bg-ink text-white" : "bg-paper text-ink hover:bg-surface-2")}
            >
              {r.size}
            </button>
          );
        })}
      </div>
      <p className="mt-5 mb-2 text-[15px] font-medium text-ink">
        Or your own numbers <span className="font-normal text-muted">(optional)</span>
      </p>
      <MeasureInputs value={m} onChange={(v) => onChange({ ...m, ...v })} />
      <SizeResult value={m} />
      <p className="mt-3 text-[13px] leading-5 text-muted">
        Not sure how?{" "}
        <Link href="/size-guide" target="_blank" className="font-medium text-ink underline underline-offset-4">
          See how to measure
        </Link>
        .
      </p>
    </div>
  );
}
