"use client";
import { Photo } from "@/components/ui/Photo";
import { Sheet } from "@/components/ui/Sheet";
import { cn } from "@/lib/format";

export interface ColourPhoto {
  key: string;
  name: string;
  hex: string;
  src: string;
}

/** Every photographed colour side by side, large enough to choose from. */
export function CompareColours({ open, onClose, items, selected, onPick }: { open: boolean; onClose: () => void; items: ColourPhoto[]; selected: string; onPick: (key: string) => void }) {
  return (
    <Sheet open={open} onClose={onClose} title="Compare colours" wide>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {items.map((c) => {
          const on = c.key === selected;
          return (
            <li key={c.key}>
              <button type="button" aria-pressed={on} onClick={() => onPick(c.key)} className="block w-full text-left transition-transform active:scale-[0.98]">
                <span className={cn("relative block aspect-[3/4] overflow-hidden rounded-[20px] bg-surface", on && "ring-2 ring-ink ring-offset-2")}>
                  <Photo src={c.src} alt={`In ${c.name}`} sizes="(max-width: 640px) 45vw, 270px" className="object-cover object-top" />
                </span>
                <span className="mt-2 flex items-center gap-2 text-[14px] font-medium">
                  <span className="size-3 shrink-0 rounded-full ring-1 ring-black/10" style={{ background: c.hex }} />
                  <span className="truncate">{c.name}</span>
                  {on && <span className="ml-auto text-[12px] font-normal text-muted">Chosen</span>}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </Sheet>
  );
}
