import { Photo } from "@/components/ui/Photo";
import Link from "next/link";

export interface FanItem {
  src: string;
  alt: string;
  href: string;
}

// [translateX %, rotate deg, scale, z, hidden on phones]
const SLOTS: [number, number, number, number, boolean][] = [
  [-118, -10, 0.78, 1, true],
  [-62, -6, 0.88, 2, false],
  [0, 0, 1, 5, false],
  [62, 6, 0.88, 2, false],
  [118, 10, 0.78, 1, true],
];

/** Rounded photo cards that start stacked and fan out as the page appears (CSS only, so nothing waits for JavaScript). */
export function FannedPhotos({ items }: { items: FanItem[] }) {
  const offset = Math.floor((SLOTS.length - items.length) / 2);
  return (
    <div className="relative mx-auto h-[380px] w-full max-w-5xl sm:h-[520px]">
      {items.map((it, i) => {
        const [x, rot, scale, z, mobileHidden] = SLOTS[i + offset];
        const centre = i + offset === 2;
        return (
          <Link
            key={it.src}
            href={it.href}
            data-photo={it.src}
            className={`fan-card group absolute top-0 left-1/2 h-[340px] w-[240px] overflow-hidden rounded-[30px] bg-surface shadow-[0_30px_60px_-28px_rgb(10_10_10/0.5)] ring-1 ring-black/5 sm:h-[470px] sm:w-[330px] ${mobileHidden ? "hidden md:block" : ""}`}
            style={{ transform: `translateX(calc(-50% + ${x}%)) rotate(${rot}deg) scale(${scale})`, zIndex: z, animationDelay: `${120 + Math.abs(i + offset - 2) * 80}ms` }}
          >
            <Photo src={it.src} alt={it.alt} eager={!mobileHidden} priority={centre} sizes="(max-width: 640px) 240px, 330px" className="hover-zoom object-cover" />
          </Link>
        );
      })}
    </div>
  );
}
