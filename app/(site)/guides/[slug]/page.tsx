import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CtaBand } from "@/components/ui/CtaBand";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Faq } from "@/components/ui/Faq";
import { Photo } from "@/components/ui/Photo";
import { DesignCard } from "@/components/DesignCard";
import { BUSINESS_ID, JsonLd, faqLd } from "@/components/JsonLd";
import { guides } from "@/data/guides";
import { site } from "@/config/site";
import { formatDate } from "@/lib/format";
import { Rich } from "@/lib/rich-text";
import { pageMeta } from "@/lib/seo";
import { listDesignCards, loadCatalog } from "@/lib/server/catalog";

export const revalidate = 3600;

export function generateStaticParams() {
  return guides.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/guides/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const g = guides.find((x) => x.slug === slug);
  if (!g) return {};
  return pageMeta({ title: g.title, description: g.description, path: `/guides/${g.slug}`, type: "article" });
}

export default async function GuidePage({ params }: PageProps<"/guides/[slug]">) {
  const { slug } = await params;
  const g = guides.find((x) => x.slug === slug);
  if (!g) notFound();
  const [cards, catalog] = await Promise.all([listDesignCards(), loadCatalog()]);
  const shown = g.designs.flatMap((s) => cards.find((c) => c.design.slug === s) ?? []);
  const others = guides.filter((x) => x.slug !== g.slug).slice(0, 4);
  return (
    <div className="container-x py-8 md:py-12">
      <article className="mx-auto max-w-3xl">
        <Breadcrumbs items={[{ name: "Home", url: "/" }, { name: "Guides", url: "/guides" }, { name: g.title, url: `/guides/${g.slug}` }]} />
        <h1 className="h-display mt-5 text-[2.5rem] leading-[1.05] [text-wrap:balance] sm:text-5xl">{g.title}</h1>
        <p className="mt-5 text-[18px] leading-8 text-ink/80">{g.description}</p>
        <p className="mt-4 text-[13px] text-muted">
          Nool &amp; Mal studio, Kotte · Updated <time dateTime={g.updated}>{formatDate(g.updated)}</time>
        </p>
        <div className="relative mt-8 aspect-[4/3] overflow-hidden rounded-[28px] bg-surface">
          <Photo src={g.image.src} alt={g.image.alt} priority sizes="(max-width: 800px) 100vw, 768px" className="object-cover object-top" />
        </div>
        <div className="prose-nm mt-10">
          {g.sections.map((s) => (
            <section key={s.h}>
              <h2>{s.h}</h2>
              {s.list && (
                <ul>
                  {s.list.map((li) => (
                    <li key={li}>
                      <Rich text={li} />
                    </li>
                  ))}
                </ul>
              )}
              {s.p?.map((p) => (
                <p key={p}>
                  <Rich text={p} />
                </p>
              ))}
            </section>
          ))}
        </div>
        {g.faqs && (
          <section className="mt-12">
            <h2 className="mb-4 text-[1.5rem] font-semibold tracking-[-0.02em]">Questions</h2>
            <Faq items={g.faqs} />
            <JsonLd data={faqLd(g.faqs)} />
          </section>
        )}
      </article>

      {shown.length > 0 && (
        <section className="mt-20">
          <h2 className="h-display text-[2rem] leading-tight">Designs from this guide</h2>
          <div data-view="small" className="group/tiles mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {shown.map((c) => (
              <DesignCard key={c.design.id} item={c} palette={catalog.palette} />
            ))}
          </div>
        </section>
      )}

      <section className="mt-20">
        <h2 className="h-display text-[2rem] leading-tight">Keep reading</h2>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {others.map((o) => (
            <li key={o.slug}>
              <Link href={`/guides/${o.slug}`} className="card block h-full p-5 transition-colors hover:bg-surface-2">
                <span className="block text-[17px] leading-snug font-semibold tracking-[-0.01em]">{o.title}</span>
                <span className="mt-1.5 block text-[14px] leading-6 text-muted">{o.description}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <CtaBand />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: g.title,
          description: g.description,
          image: [`${site.url}${g.image.src}`],
          datePublished: g.published,
          dateModified: g.updated,
          inLanguage: "en-LK",
          author: { "@type": "Organization", "@id": BUSINESS_ID, name: site.name, url: site.url },
          publisher: { "@id": BUSINESS_ID },
          mainEntityOfPage: `${site.url}/guides/${g.slug}`,
        }}
      />
    </div>
  );
}
