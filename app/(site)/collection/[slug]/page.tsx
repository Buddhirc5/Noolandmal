import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Customiser } from "@/components/customiser/Customiser";
import { RecentlyViewed } from "@/components/collection/RecentlyViewed";
import { DesignCard } from "@/components/DesignCard";
import { BUSINESS_ID, JsonLd } from "@/components/JsonLd";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { categories, site } from "@/config/site";
import { landingsFor } from "@/data/landings";
import { colorName } from "@/lib/colors";
import { defaultSelections } from "@/lib/pricing";
import { relatedDesigns } from "@/lib/related";
import { pageMeta } from "@/lib/seo";
import { getDesignBundle, listDesignCards, listDesigns, loadCatalog, publicCatalog, queueWeeks } from "@/lib/server/catalog";

export const revalidate = 3600;

export async function generateStaticParams() {
  return (await listDesigns()).map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: PageProps<"/collection/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const b = await getDesignBundle(slug);
  if (!b) return { title: "Design not found", robots: { index: false } };
  const price = b.design.base_price.toLocaleString("en-LK");
  const tail = ` Made to order in Sri Lanka from LKR ${price}, in any colour.`;
  const text = b.design.description.length + tail.length > 158 ? `${b.design.description.slice(0, 155 - tail.length).replace(/[\s,;:]+\S*$/, "")}…` : b.design.description;
  return pageMeta({
    title: `${b.design.name}, made to order`,
    description: `${text}${tail}`,
    path: `/collection/${slug}`,
    image: null,
  });
}

export default async function DesignPage({ params }: PageProps<"/collection/[slug]">) {
  const { slug } = await params;
  const [bundle, catalog, weeks, cards] = await Promise.all([getDesignBundle(slug), loadCatalog(), queueWeeks(), listDesignCards()]);
  if (!bundle) notFound();
  const { design } = bundle;
  const base = defaultSelections(design, bundle.regions, catalog);
  const url = `${site.url}/collection/${slug}`;
  const fabric = catalog.fabrics.find((f) => f.key === design.default_fabric);
  const related = relatedDesigns(design, cards.map((c) => c.design), 4).flatMap((d) => cards.find((c) => c.design.id === d.id) ?? []);
  const topics = landingsFor(design);

  // Search data for the design: starting prices only, because the final price is quoted on WhatsApp
  const prices = [design.base_price, ...design.versions.map((v) => design.base_price + v.price)];
  const product = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}#product`,
    name: design.name,
    description: design.description,
    url,
    sku: design.slug,
    image: [...design.images, ...Object.values(design.color_images).flatMap((v) => v.slice(0, 1))].slice(0, 12).map((i) => `${site.url}${i}`),
    brand: { "@type": "Brand", name: site.name },
    category: categories.find((c) => c.key === design.category)?.label ?? design.category,
    ...(fabric ? { material: fabric.name } : {}),
    ...(Object.keys(design.color_images).length ? { color: Object.keys(design.color_images).map((k) => colorName(k, catalog.palette)).join("/") } : {}),
    audience: { "@type": "PeopleAudience", suggestedGender: "female" },
    offers: {
      "@type": "AggregateOffer",
      url,
      priceCurrency: "LKR",
      lowPrice: Math.min(...prices),
      highPrice: Math.max(...prices),
      offerCount: prices.length,
      itemCondition: "https://schema.org/NewCondition",
      availability: "https://schema.org/MadeToOrder",
      seller: { "@id": BUSINESS_ID },
    },
  };

  return (
    <div className="container-x py-6 md:py-10">
      <Breadcrumbs className="mb-5" items={[{ name: "Home", url: "/" }, { name: "Collection", url: "/collection" }, { name: design.name, url: `/collection/${slug}` }]} />
      <Customiser bundle={bundle} catalog={publicCatalog(catalog)} initial={base} queueWeeks={weeks} now={new Date().toISOString()} />

      <section aria-labelledby="related-title" className="lg:pt-6">
        <h2 id="related-title" className="text-[1.6rem] font-semibold tracking-[-0.025em] sm:text-[2rem]">
          You may also like
        </h2>
        <div data-view="small" className="group/tiles mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {related.map((c) => (
            <DesignCard key={c.design.id} item={c} palette={catalog.palette} />
          ))}
        </div>
        {topics.length > 0 && (
          <nav aria-label="More like this" className="mt-6 flex flex-wrap gap-2">
            {topics.map((t) => (
              <Link key={t.slug} href={`/dresses/${t.slug}`} className="chip min-h-10">
                {t.nav}
              </Link>
            ))}
          </nav>
        )}
      </section>
      <RecentlyViewed except={slug} />
      <JsonLd data={product} />
    </div>
  );
}
