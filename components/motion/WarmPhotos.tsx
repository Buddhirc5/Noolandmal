"use client";
import { useEffect } from "react";
import { warmPhoto } from "@/lib/photo-src";
import { HERO_SIZES } from "@/lib/photo-sizes";

/** Starts loading a design's large photo the moment a finger or mouse lands on its card. */
export function WarmPhotos() {
  useEffect(() => {
    const warm = (e: Event) => {
      const link = (e.target as Element | null)?.closest?.("a[data-photo]");
      if (link) void warmPhoto(link.getAttribute("data-photo") ?? undefined, HERO_SIZES);
    };
    document.addEventListener("pointerdown", warm, { passive: true });
    document.addEventListener("mouseover", warm, { passive: true });
    return () => {
      document.removeEventListener("pointerdown", warm);
      document.removeEventListener("mouseover", warm);
    };
  }, []);
  return null;
}
