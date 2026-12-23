"use client";
import { useEffect, useState } from "react";
import { MEASURE_FIELDS } from "@/lib/measurements";
import { cmToIn, inToCm, suggestSize } from "@/lib/size-finder";
import { cn } from "@/lib/format";

export type Unit = "cm" | "in";
type Key = (typeof MEASURE_FIELDS)[number][0];
export type BodyNumbers = Partial<Record<Key, number | null>>;

/** Number boxes in centimetres or inches. Always reports centimetres. */
export function MeasureInputs({ value, onChange, fields = MEASURE_FIELDS.map(([k]) => k), tone = "paper" }: { value: BodyNumbers; onChange: (v: BodyNumbers) => void; fields?: readonly Key[]; tone?: "paper" | "surface" }) {
  const [unit, setUnit] = useState<Unit>("cm");
  // what was typed, kept as text so "36." isn't rewritten while typing
  const [text, setText] = useState<Partial<Record<Key, string>>>({});
  const show = (k: Key, u: Unit) => (value[k] ? String(u === "cm" ? value[k] : cmToIn(value[k]!)) : "");
  // values that arrive from outside (saved measurements, reset) replace what was typed
  const outside = MEASURE_FIELDS.map(([k]) => value[k] ?? "").join("|");
  useEffect(() => {
    setText((t) => {
      const next = { ...t };
      for (const [k] of MEASURE_FIELDS) {
        const typed = parseFloat(t[k] ?? "");
        const cm = Number.isFinite(typed) ? (unit === "cm" ? typed : inToCm(typed)) : null;
        if (cm !== (value[k] ?? null)) next[k] = show(k, unit);
      }
      return next;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [outside]);

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <p className="text-[14px] text-muted">Body measurements</p>
        <div className={cn("flex rounded-full p-1", tone === "paper" ? "bg-paper" : "bg-surface")} role="radiogroup" aria-label="Units">
          {(["cm", "in"] as const).map((u) => (
            <button
              key={u}
              type="button"
              role="radio"
              aria-checked={unit === u}
              onClick={() => {
                setUnit(u);
                setText(Object.fromEntries(MEASURE_FIELDS.map(([k]) => [k, show(k, u)])));
              }}
              className={cn("min-h-9 rounded-full px-3.5 text-[13px] font-medium transition-colors", unit === u ? "bg-ink text-white" : "text-ink")}
            >
              {u === "cm" ? "cm" : "inches"}
            </button>
          ))}
        </div>
      </div>
      <div className={cn("mt-3 grid gap-3", fields.length === 3 ? "grid-cols-3" : "grid-cols-2 sm:grid-cols-4")}>
        {MEASURE_FIELDS.filter(([k]) => fields.includes(k)).map(([k, label]) => (
          <label key={k} className="block min-w-0">
            <span className="mb-1 block truncate text-[13px] text-muted">{label}</span>
            <input
              type="text"
              inputMode="decimal"
              autoComplete="off"
              maxLength={5}
              placeholder={unit === "cm" ? { bust: "91", waist: "74", hip: "99", length: "140" }[k] : { bust: "36", waist: "29", hip: "39", length: "55" }[k]}
              className={cn("input h-12 rounded-[14px] border-0 tabular-nums", tone === "paper" ? "bg-paper" : "bg-surface")}
              value={text[k] ?? ""}
              onChange={(e) => {
                const raw = e.target.value.replace(",", ".").replace(/[^\d.]/g, "");
                setText((t) => ({ ...t, [k]: raw }));
                const n = parseFloat(raw);
                const cm = unit === "cm" ? n : inToCm(n);
                onChange({ ...value, [k]: Number.isFinite(cm) && cm >= 20 && cm <= 250 ? cm : null });
              }}
            />
          </label>
        ))}
      </div>
    </div>
  );
}

/** "Your size on our chart: M", worked out from the numbers above. */
export function SizeResult({ value }: { value: BodyNumbers }) {
  const s = suggestSize(value);
  if (!s) return null;
  return (
    <div role="status" className="animate-page-in mt-4 flex items-center gap-4 rounded-[18px] bg-gold-50 px-4 py-3.5">
      {s.size && <span className="text-[1.7rem] leading-none font-semibold tracking-[-0.03em] text-orchid">{s.size}</span>}
      <p className="text-[14px] leading-6">
        {s.size ? (
          <>
            Closest to size {s.size} (UK {s.uk}) on our chart.{s.mixed ? " Your numbers fall across more than one size, so we'd cut to your own measurements." : " We cut to your own numbers, so an exact match isn't needed."}
          </>
        ) : (
          "You're outside our standard chart, which is no problem: your dress is cut to your own measurements."
        )}
      </p>
    </div>
  );
}
