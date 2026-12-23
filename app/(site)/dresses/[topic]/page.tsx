import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DesignCard } from "@/components/DesignCard";
import { JsonLd, faqLd, itemListLd } from "@/components/JsonLd";
import { Accent, stripAccent } from "@/components/ui/Accent";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { CtaBand } from "@/components/ui/CtaBand";
import { Faq } from "@/components/ui/Faq";
import { guides } from "@/data/guides";
import { landingBySlug, landings } from "@/data/landings";
import { lkr } from "@/lib/format";
import { pageMeta } from "@/lib/seo";
import { listDesignCards, loadCatalog } from "@/lib/server/catalog";

export const revalidate = 3600;

export function generateStaticParams() {
  return landings.map((l) => ({ topic: l.slug }));
}

export async function generateMetadata({ params }: PageProps<"/dresses/[topic]">): Promise<Metadata> {
  const l = landingBySlug((await params).topic);
  if (!l) return {};
  return pageMeta({ title: l.title, description: l.description, path: `/dresses/${l.slug}` });
}

export default async function TopicPage({ params }: PageProps<"/dresses/[topic]">) {
  const l = landingBySlug((await params).topic);
  if (!l) notFound();
  const [all, catalog] = await Promise.all([listDesignCards(), loadCatalog()]);
  const cards = all.filter((c) => l.match(c.design));
  const from = cards.length ? Math.min(...cards.map((c) => c.design.base_price)) : null;
  const reading = l.guides.flatMap((s) => guides.find((g) => g.slug === s) ?? []);
  const others = landings.filter((x) => x.slug !== l.slug && all.filter((c) => x.match(c.design)).length >= 3);
  return (
    <div className="container-x py-8 md:py-12">
      <Breadcrumbs items={[{ name: "Home", url: "/" }, { name: "Collection", url: "/collection" }, { name: l.nav, url: `/dresses/${l.slug}` }]} />
      <header className="mt-6 max-w-3xl">
        <h1 className="h-display text-[2.6rem] leading-[1.03] [text-wrap:balance] sm:text-[3.6rem]">
          <Accent text={l.h1} />
        </h1>
        <p className="mt-5 text-[17px] leading-8 text-ink/80">{l.intro}</p>
        {from !== null && (
          <p className="mt-4 text-[15px] text-muted">
            {cards.length} designs, from <span className="font-semibold text-ink">{lkr(from)}</span>. Any colour at no extra cost.
          </p>
        )}
      </header>
      <div data-view="small" className="group/tiles mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
        {cards.map((c, i) => (
          <DesignCard key={c.design.id} item={c} palette={catalog.palette} priority={i < 2} eager={i < 4} headingLevel="h2" />
        ))}
      </div>

      <section className="mt-20">
        <h2 className="h-display text-[2rem] leading-tight sm:text-[2.6rem]">Before you choose</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3" data-reveal-stagger>
          {l.tips.map((t) => (
            <div key={t.h} className="card p-6">
              <h3 className="text-[18px] font-semibold tracking-[-0.01em]">{t.h}</h3>
              <p className="mt-2 text-[15px] leading-7 text-muted">{t.p}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-20 grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <h2 className="h-display text-[2rem] leading-tight">Questions</h2>
          <div className="mt-6">
            <Faq items={l.faqs} />
          </div>
        </div>
        <div>
          <h2 className="h-display text-[2rem] leading-tight">Read next</h2>
          <ul className="mt-6 space-y-3">
            {reading.map((g) => (
              <li key={g.slug}>
                <Link href={`/guides/${g.slug}`} className="card block p-5 transition-colors hover:bg-surface-2">
                  <span className="block text-[16px] leading-snug font-semibold">{g.title}</span>
                </Link>
              </li>
            ))}
          </ul>
          <nav aria-label="Other occasions" className="mt-8 flex flex-wrap gap-2">
            {others.map((o) => (
              <Link key={o.slug} href={`/dresses/${o.slug}`} className="chip min-h-10">
                {o.nav}
              </Link>
            ))}
          </nav>
        </div>
      </section>
      <CtaBand title="Have something else in *mind*?" sub="Send a photo or a link and get a quotation on WhatsApp." />
      <JsonLd data={itemListLd(stripAccent(l.h1), `/dresses/${l.slug}`, cards.map((c) => ({ slug: c.design.slug, name: c.design.name, image: c.design.images[0] })))} />
      <JsonLd data={faqLd(l.faqs)} />
    </div>
  );
}
