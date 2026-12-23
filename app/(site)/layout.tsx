import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppFab } from "@/components/layout/WhatsAppFab";
import { JsonLd, organizationLd, websiteLd } from "@/components/JsonLd";
import { RevealObserver } from "@/components/motion/RevealObserver";
import { WarmPhotos } from "@/components/motion/WarmPhotos";
import { PageView } from "@/components/analytics/PageView";
import { listDesignCards } from "@/lib/server/catalog";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const prices = (await listDesignCards()).map((c) => c.design.base_price);
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-full focus:bg-paper focus:px-4 focus:py-2">
        Skip to content
      </a>
      <Header />
      <main id="main" className="relative z-10 bg-paper pb-24 md:rounded-b-[48px] md:shadow-[0_30px_60px_-30px_rgb(10_10_10/0.35)]">
        {children}
      </main>
      <Footer />
      <WhatsAppFab />
      <RevealObserver />
      <WarmPhotos />
      <PageView />
      <JsonLd data={organizationLd(prices)} />
      <JsonLd data={websiteLd()} />
    </>
  );
}
