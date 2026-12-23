"use client";
import { useEffect, useState } from "react";
import { DEVICE_KEYS, readLocal, writeLocal } from "@/lib/device-store";
import { MeasureInputs, SizeResult, type BodyNumbers } from "./MeasureInputs";

/** Stand-alone size finder for the size guide. Numbers are remembered for the design pages. */
export function SizeFinder() {
  const [m, setM] = useState<BodyNumbers>({});
  useEffect(() => {
    const saved = readLocal<BodyNumbers>(DEVICE_KEYS.measurements);
    if (saved) setM(saved);
  }, []);
  return (
    <div className="card p-5 sm:p-7">
      <h2 className="text-[1.35rem] font-semibold tracking-[-0.02em]">Find your size</h2>
      <p className="mt-1 mb-5 text-[15px] leading-6 text-muted">Type what you know. We&apos;ll fill it in for you when you choose a design on this phone.</p>
      <MeasureInputs
        value={m}
        fields={["bust", "waist", "hip"]}
        onChange={(v) => {
          setM(v);
          writeLocal(DEVICE_KEYS.measurements, v);
        }}
      />
      <SizeResult value={m} />
    </div>
  );
}
