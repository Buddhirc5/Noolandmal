import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { landings } from "@/data/landings";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-ivory p-6 text-center">
      <Link href="/" aria-label="Nool & Mal home">
        <Logo variant="icon" size={56} />
      </Link>
      <h1 className="h-display mt-6 text-[2.4rem] leading-tight sm:text-5xl">We couldn&apos;t find that page</h1>
      <p className="mt-3 max-w-md text-[16px] leading-7 text-muted">The design may have been renamed or taken down. If you&apos;re looking for an order, use your code and mobile number on the tracker.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/collection" className="btn-primary h-12 px-6">
          See the collection
        </Link>
        <Link href="/track" className="btn-secondary h-12 px-6">
          Track an order
        </Link>
      </div>
      <nav aria-label="Dresses by occasion" className="mt-10 flex max-w-xl flex-wrap justify-center gap-2">
        {landings.map((l) => (
          <Link key={l.slug} href={`/dresses/${l.slug}`} className="chip min-h-10">
            {l.nav}
          </Link>
        ))}
      </nav>
    </main>
  );
}
