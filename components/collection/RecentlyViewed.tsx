"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Photo } from "@/components/ui/Photo";
import { DEVICE_KEYS, readLocal, type RecentDesign } from "@/lib/device-store";
import { lkr } from "@/lib/format";

/** Designs opened earlier on this phone. Shows nothing on a first visit. */
export function RecentlyViewed({ except }: { except?: string }) {
  const [items, setItems] = useState<RecentDesign[]>([]);
  useEffect(() => {
    const list = readLocal<RecentDesign[]>(DEVICE_KEYS.recent);
    if (Array.isArray(list)) setItems(list.filter((x) => x?.slug && x.slug !== except).slice(0, 8));
  }, [except]);
  if (items.length < 2) return null;
  return (
    <section className="mt-16" aria-labelledby="recent-title">
      <h2 id="recent-title" className="text-[1.4rem] font-semibold tracking-[-0.02em]">
        Recently viewed
      </h2>
      <ul className="-mx-4 mt-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0">
        {items.map((x) => (
          <li key={x.slug} className="w-[132px] shrink-0 snap-start sm:w-[160px]">
            <Link href={`/collection/${x.slug}`} data-photo={x.image ?? undefined} className="group block transition-transform active:scale-[0.98]">
              <span className="relative block aspect-[3/4] overflow-hidden rounded-[20px] bg-surface">{x.image && <Photo src={x.image} alt="" sizes="160px" className="hover-zoom object-cover object-top" />}</span>
              <span className="mt-2 line-clamp-1 block text-[14px] font-medium">{x.name}</span>
              <span className="block text-[13px] text-muted">from {lkr(x.price)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
