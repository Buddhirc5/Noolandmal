import Link from "next/link";
import { DesignCard } from "@/components/DesignCard";
import { CollectionBrowser, type BrowserItem } from "@/components/collection/CollectionBrowser";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { RecentlyViewed } from "@/components/collection/RecentlyViewed";
import { JsonLd, breadcrumbLd, itemListLd } from "@/components/JsonLd";
import { listDesignCards, loadCatalog } from "@/lib/server/catalog";
import { colorName } from "@/lib/colors";
import { categories, occasions } from "@/config/site";
import { landings } from "@/data/landings";
import { pageMeta } from "@/lib/seo";

export const revalidate = 3600;
export const metadata = pageMeta({
  title: "Made-to-order dresses, gowns & sarees: the collection",
  description: "Browse every Nool & Mal design: party dresses, evening gowns, pre-draped sarees, lehenga sets and office wear, made to your measurements in Sri Lanka.",
  path: "/collection",
});

export default async function CollectionPage() {
  const [cards, catalog] = await Promise.all([listDesignCards(), loadCatalog()]);
  const items: BrowserItem[] = cards.map((c, i) => {
    const d = c.design;
    return {
      slug: d.slug,
      category: d.category,
      occasions: d.occasions,
      price: d.base_price,
      text: [
        d.name,
        d.description,
        categories.find((x) => x.key === d.category)?.label,
        ...d.occasions,
        catalog.fabrics.find((f) => f.key === d.default_fabric)?.name,
        ...Object.keys(d.color_images).map((k) => colorName(k, catalog.palette)),
      ]
        .join(" ")
        .toLowerCase(),
      card: <DesignCard item={c} palette={catalog.palette} priority={i < 2} eager={i < 4} headingLevel="h2" />,
    };
  });
  const topics = landings.filter((l) => cards.filter((c) => l.match(c.design)).length >= 3);

  return (
    <div className="container-x py-10 md:py-16">
      <SectionHeading as="h1" eyebrow="The collection" title="Choose a design to make *yours*" sub="Every design is a starting point. Open one to choose your colour, see the starting price and get your quote on WhatsApp." />
      <nav aria-label="Shop by occasion" className="-mx-4 mt-8 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0">
        {topics.map((l) => (
          <Link key={l.slug} href={`/dresses/${l.slug}`} className="chip min-h-10 shrink-0 whitespace-nowrap">
            {l.nav}
          </Link>
        ))}
      </nav>
      <CollectionBrowser items={items} categories={categories.filter((c) => cards.some((x) => x.design.category === c.key)).map((c) => ({ value: c.key, label: c.label }))} occasions={occasions.filter((o) => cards.some((x) => x.design.occasions.includes(o))).map((o) => ({ value: o, label: o }))} />
      <RecentlyViewed />
      <JsonLd data={breadcrumbLd([{ name: "Home", url: "/" }, { name: "Collection", url: "/collection" }])} />
      <JsonLd data={itemListLd("Nool & Mal collection", "/collection", cards.map((c) => ({ slug: c.design.slug, name: c.design.name, image: c.design.images[0] })))} />
    </div>
  );
}
