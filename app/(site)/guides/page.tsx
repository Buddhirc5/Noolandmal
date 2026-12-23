import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { Photo } from "@/components/ui/Photo";
import { guides } from "@/data/guides";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Guides to custom dresses in Sri Lanka",
  description: "Practical guides from a Kotte dressmaking studio: prices, timelines, fabrics for the heat, measuring yourself, sarees, homecomings and wedding outfits.",
  path: "/guides",
});

export default function Guides() {
  return (
    <div className="container-x py-12 md:py-16">
      <PageHeader eyebrow="Guides" title="Good to *know*" sub="Straight answers about prices, timing, fabric and fit, before you order anything from anyone." />
      <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" data-reveal-stagger>
        {guides.map((g, i) => (
          <li key={g.slug}>
            <Link href={`/guides/${g.slug}`} className="group card lift flex h-full flex-col overflow-hidden p-2.5">
              <div className="relative aspect-[4/3] overflow-hidden rounded-[20px] bg-surface-2">
                <Photo src={g.image.src} alt="" eager={i < 2} sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="hover-zoom object-cover object-top" />
              </div>
              <div className="px-2.5 pt-4 pb-3">
                <h2 className="text-[1.2rem] leading-snug font-semibold tracking-[-0.02em]">{g.title}</h2>
                <p className="mt-2 text-[14px] leading-6 text-muted">{g.description}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
