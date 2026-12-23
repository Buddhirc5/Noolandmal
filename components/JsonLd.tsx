import { site } from "@/config/site";

export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export const BUSINESS_ID = `${site.url}/#business`;
export const DESIGNER_ID = `${site.url}/designer#person`;

export function websiteLd() {
  return { "@context": "https://schema.org", "@type": "WebSite", "@id": `${site.url}/#website`, name: site.name, alternateName: ["Nool and Mal", "NoolandMal"], url: `${site.url}/`, inLanguage: "en-LK", publisher: { "@id": BUSINESS_ID } };
}

export function organizationLd(prices: number[] = []) {
  return {
    "@context": "https://schema.org",
    "@type": ["ClothingStore", "LocalBusiness"],
    "@id": BUSINESS_ID,
    name: site.name,
    description: site.description,
    url: site.url,
    logo: { "@type": "ImageObject", url: `${site.url}/icon-512.png`, width: 512, height: 512 },
    image: [`${site.url}/brand/hero-studio.webp`, `${site.url}/brand/roshini-shyama.webp`],
    telephone: `+${site.whatsappNumber}`,
    ...(prices.length ? { priceRange: `LKR ${Math.min(...prices).toLocaleString("en-US")} – ${Math.max(...prices).toLocaleString("en-US")}` } : {}),
    currenciesAccepted: "LKR",
    paymentAccepted: "Bank transfer",
    address: {
      "@type": "PostalAddress",
      streetAddress: site.studio.street,
      addressLocality: site.studio.city,
      addressRegion: site.studio.region,
      addressCountry: site.studio.country,
    },
    geo: { "@type": "GeoCoordinates", latitude: site.studio.lat, longitude: site.studio.lng },
    areaServed: { "@type": "Country", name: "Sri Lanka" },
    contactPoint: { "@type": "ContactPoint", contactType: "customer service", url: `https://wa.me/${site.whatsappNumber}`, availableLanguage: ["English", "Sinhala", "Tamil"] },
    founder: { "@type": "Person", "@id": DESIGNER_ID, name: site.designer, jobTitle: "Fashion designer", url: `${site.url}/designer` },
    hasMap: site.studio.mapUrl,
    ...(site.instagram ? { sameAs: [site.instagram] } : {}),
  };
}

export function breadcrumbLd(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: `${site.url}${it.url}` })),
  };
}

export function faqLd(items: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

/** A page that lists designs, in the order shown. */
export function itemListLd(name: string, path: string, items: { slug: string; name: string; image?: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name,
    url: `${site.url}${path}`,
    isPartOf: { "@id": `${site.url}/#website` },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: items.length,
      itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, url: `${site.url}/collection/${it.slug}`, ...(it.image ? { image: `${site.url}${it.image}` } : {}) })),
    },
  };
}
