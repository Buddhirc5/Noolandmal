import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { site } from "@/config/site";
import { T } from "@/components/T";
import { landings } from "@/data/landings";
import { LanguageToggle } from "./LanguageToggle";

/** Dark footer revealed from under the page on desktop, with a giant wordmark (ceynk.lk style). */
export function Footer() {
  const cols: { title: React.ReactNode; links: [string, React.ReactNode][] }[] = [
    { title: <T k="footer.shop" />, links: [["/collection", "All designs"], ...landings.map((l): [string, React.ReactNode] => [`/dresses/${l.slug}`, l.nav]), ["/custom", <T key="c" k="nav.custom" />], ["/pricing", <T key="p" k="nav.pricing" />]] },
    { title: <T k="footer.help" />, links: [["/guides", "Guides"], ["/how-it-works", <T key="k" k="nav.how" />], ["/faq", <T key="k" k="nav.faq" />], ["/size-guide", "Size chart"], ["/track", <T key="k" k="nav.track" />], ["/contact", "Contact"]] },
    { title: <T k="footer.company" />, links: [["/designer", site.designer], ["/gallery", "Gallery"], ["/refer", "Refer a friend"], ["/creators", "Creator programme"], ["/terms", "Terms"], ["/privacy", "Privacy"], ["/account", <T key="k" k="nav.account" />]] },
  ];
  return (
    <footer className="z-0 overflow-hidden bg-ink text-white md:sticky md:bottom-0">
      <div className="container-x grid gap-12 pt-16 pb-10 md:grid-cols-[1.2fr_2fr]">
        <div>
          <Logo variant="mono" size={34} className="text-white [&_span]:text-[1.7rem]" />
          <p className="mt-5 max-w-xs text-sm leading-6 text-white/65">
            Made to order in Sri Lanka. Designed by {site.designer} and sewn by hand in our Kotte studio.
          </p>
          <address className="mt-6 text-sm leading-6 text-white/80 not-italic">
            {site.studio.street}
            <br />
            {site.studio.city}
            <br />
            <a href={site.studio.mapUrl} target="_blank" rel="noopener noreferrer" className="text-pink-light underline-offset-4 hover:underline">
              Open in Google Maps
            </a>
          </address>
          <div className="mt-6 flex flex-wrap gap-2">
            <a className="btn bg-pink px-5 text-white hover:bg-orchid" href={`https://wa.me/${site.whatsappNumber}`} target="_blank" rel="noopener noreferrer">
              WhatsApp {site.phoneDisplay}
            </a>
            {site.instagram && (
            <a className="btn border border-white/20 px-5 text-white hover:bg-white/10" href={site.instagram} target="_blank" rel="noopener noreferrer">
              Instagram
            </a>
            )}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {cols.map((c, i) => (
            <div key={i}>
              <h2 className="text-[12px] font-medium tracking-[0.16em] text-white/50 uppercase">{c.title}</h2>
              <ul className="mt-4 space-y-3 text-[15px]">
                {c.links.map(([href, label]) => (
                  <li key={href}>
                    <Link href={href} className="text-white/85 transition-colors hover:text-pink-light">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="container-x flex flex-col gap-4 border-t border-white/10 py-6 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {new Date().getFullYear()} Nool &amp; Mal · {site.studio.hours}
        </p>
        <LanguageToggle dark />
      </div>
      {/* decorative: drawn with ::before so it isn't read out or treated as body text */}
      <div aria-hidden data-text="Nool & Mal" className="pointer-events-none -mb-[0.22em] text-center font-logo text-[21vw] leading-[0.9] font-semibold tracking-tight whitespace-nowrap text-white/[0.07] select-none before:content-[attr(data-text)]" />
    </footer>
  );
}
