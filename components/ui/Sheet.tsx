"use client";
import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/format";

/** Rounded dialog that rises into place and closes on Escape, the backdrop or the cross. */
export function Sheet({ open, onClose, title, wide = false, children }: { open: boolean; onClose: () => void; title: string; wide?: boolean; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-label={title}
      className={cn("sheet m-auto max-h-[92dvh] w-[calc(100vw-24px)] overflow-y-auto overscroll-contain rounded-[32px] bg-paper p-0 text-ink shadow-2xl backdrop:bg-ink/50", wide ? "max-w-[860px]" : "max-w-[560px]")}
    >
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-paper px-5 py-3.5">
        <h2 className="text-[1.35rem] font-semibold tracking-[-0.02em]">{title}</h2>
        <button type="button" className="-mr-2 flex size-11 items-center justify-center rounded-full hover:bg-surface" onClick={onClose} aria-label="Close">
          <X className="size-5" aria-hidden />
        </button>
      </div>
      <div className="p-5">{children}</div>
    </dialog>
  );
}
