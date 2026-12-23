"use client";
import { useRef, useState } from "react";
import { Sheet } from "@/components/ui/Sheet";
import { nearestColour } from "@/lib/colors";
import type { PaletteColor } from "@/lib/types";

const MAX_SIDE = 900;

/**
 * Pick a colour out of the customer's own photo (a saree, a tie, an invitation card).
 * The photo is read on their phone and never uploaded.
 */
export function MatchColour({ open, onClose, palette, onPick }: { open: boolean; onClose: () => void; palette: PaletteColor[]; onPick: (value: string) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [spot, setSpot] = useState<{ x: number; y: number; hex: string } | null>(null);
  const near = spot ? nearestColour(spot.hex, palette) : null;

  const load = async (file: File | undefined) => {
    if (!file) return;
    setError("");
    try {
      const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
      const c = canvas.current!;
      const k = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
      c.width = Math.round(bmp.width * k);
      c.height = Math.round(bmp.height * k);
      c.getContext("2d", { willReadFrequently: true })!.drawImage(bmp, 0, 0, c.width, c.height);
      bmp.close();
      setReady(true);
      setSpot(null);
      requestAnimationFrame(() => pick(0.5, 0.5));
    } catch {
      setError("That photo couldn't be opened. Try a JPG or a screenshot.");
    }
  };

  /** average of a small patch, so weave and noise don't decide the colour */
  const pick = (fx: number, fy: number) => {
    const c = canvas.current;
    if (!c) return;
    const r = Math.max(3, Math.round(Math.min(c.width, c.height) / 90));
    const x = Math.min(c.width - 1, Math.max(0, Math.round(fx * c.width)));
    const y = Math.min(c.height - 1, Math.max(0, Math.round(fy * c.height)));
    const { data } = c.getContext("2d", { willReadFrequently: true })!.getImageData(Math.max(0, x - r), Math.max(0, y - r), r * 2 + 1, r * 2 + 1);
    const sum = [0, 0, 0];
    let n = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 200) continue;
      for (let j = 0; j < 3; j++) sum[j] += data[i + j];
      n++;
    }
    if (!n) return;
    const hex = `#${sum.map((v) => Math.round(v / n).toString(16).padStart(2, "0")).join("")}`;
    setSpot({ x: fx * 100, y: fy * 100, hex });
  };
  const fromPointer = (e: React.PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    pick(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)));
  };
  const nudge = (e: React.KeyboardEvent) => {
    const d = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[e.key];
    if (!d || !spot) return;
    e.preventDefault();
    pick(Math.min(1, Math.max(0, (spot.x + d[0]) / 100)), Math.min(1, Math.max(0, (spot.y + d[1]) / 100)));
  };

  return (
    <Sheet open={open} onClose={onClose} title="Match a colour">
      <p className="text-[15px] leading-6 text-muted">Choose a photo of the fabric, outfit or card you want to match, then drag the ring over the colour. Daylight photos work best. The photo stays on your phone.</p>
      <div className={ready ? "mt-4" : "hidden"}>
        <div
          className="relative mx-auto w-fit cursor-crosshair touch-none overflow-hidden rounded-[22px] bg-surface select-none"
          tabIndex={0}
          role="application"
          aria-label="Your photo. Drag, or use the arrow keys, to choose a colour."
          onKeyDown={nudge}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            fromPointer(e);
          }}
          onPointerMove={(e) => e.buttons > 0 && fromPointer(e)}
        >
          <canvas ref={canvas} className="block max-h-[46dvh] max-w-full" />
          {spot && <span className="pointer-events-none absolute size-12 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white shadow-[0_0_0_1.5px_rgb(0_0_0/0.45),0_6px_16px_rgb(0_0_0/0.35)]" style={{ left: `${spot.x}%`, top: `${spot.y}%`, background: spot.hex }} aria-hidden />}
        </div>
      </div>
      {error && (
        <p role="alert" className="mt-4 text-[14px] text-danger">
          {error}
        </p>
      )}
      {ready && spot && (
        <div className="mt-4 grid grid-cols-2 gap-3" aria-live="polite">
          <button type="button" onClick={() => onPick(spot.hex)} className="rounded-[20px] bg-surface p-3 text-left transition-transform active:scale-[0.98]">
            <span className="block h-14 rounded-[14px] ring-1 ring-black/10" style={{ background: spot.hex }} />
            <span className="mt-2.5 block text-[14px] font-semibold">Use this exact shade</span>
            <span className="block text-[13px] text-muted">{spot.hex.toUpperCase()}</span>
          </button>
          {near && (
            <button type="button" onClick={() => onPick(near.key)} className="rounded-[20px] bg-surface p-3 text-left transition-transform active:scale-[0.98]">
              <span className="block h-14 rounded-[14px] ring-1 ring-black/10" style={{ background: near.hex }} />
              <span className="mt-2.5 block text-[14px] font-semibold">Use {near.name}</span>
              <span className="block text-[13px] text-muted">Closest in our palette</span>
            </button>
          )}
        </div>
      )}
      <label className={`${ready ? "btn-secondary" : "btn-primary"} relative mt-4 h-12 w-full cursor-pointer focus-within:outline-2 focus-within:outline-offset-3 focus-within:outline-pink`}>
        {ready ? "Choose another photo" : "Choose a photo"}
        <input
          type="file"
          accept="image/*"
          className="absolute inset-0 cursor-pointer opacity-0"
          onChange={(e) => {
            void load(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </label>
    </Sheet>
  );
}
