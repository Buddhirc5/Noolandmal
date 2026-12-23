import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Figtree, Instrument_Serif, Noto_Sans_Sinhala, Noto_Sans_Tamil, Noto_Serif_Sinhala } from "next/font/google";
import "./globals.css";
import { site } from "@/config/site";
import { I18nProvider } from "@/components/I18nProvider";

// Logo wordmark only
const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: "600", variable: "--font-cormorant", display: "swap", preload: false });
// UI + headings (geometric sans, close to the ceynk.lk look)
const figtree = Figtree({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-figtree", display: "swap" });
// Italic accent words and numerals
const instrument = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-instrument", display: "swap" });
const sinhala = Noto_Sans_Sinhala({ subsets: ["sinhala"], weight: ["400", "500", "600"], variable: "--font-sinhala", display: "swap", preload: false });
const serifSinhala = Noto_Serif_Sinhala({ subsets: ["sinhala"], weight: ["500", "600"], variable: "--font-serif-sinhala", display: "swap", preload: false });
const tamil = Noto_Sans_Tamil({ subsets: ["tamil"], weight: ["400", "500", "600"], variable: "--font-tamil", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "Nool & Mal — Made-to-order dresses in Sri Lanka", template: "%s · Nool & Mal" },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.designer, url: "/designer" }],
  creator: site.designer,
  publisher: site.name,
  category: "fashion",
  formatDetection: { telephone: false, address: false, email: false },
  openGraph: { type: "website", siteName: site.name, locale: "en_LK" },
  twitter: { card: "summary_large_image" },
  // Paste the codes from Search Console / Bing Webmaster Tools into these variables in Vercel
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION } : undefined,
  },
  icons: { icon: [{ url: "/favicon.ico", sizes: "any" }, { url: "/icon.svg", type: "image/svg+xml" }], apple: "/apple-touch-icon.png" },
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#0A0A0A",
  width: "device-width",
  initialScale: 1,
  // lets the admin's bottom bar sit above the iPhone home indicator
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning className={`${cormorant.variable} ${figtree.variable} ${instrument.variable} ${sinhala.variable} ${serifSinhala.variable} ${tamil.variable}`}>
      <head>
        {/* lets reveal animations hide content only when JavaScript runs */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body className="min-h-dvh">
        <I18nProvider>{children}</I18nProvider>
      </body>
    </html>
  );
}
