import Link from "next/link";
import { JsonLd, breadcrumbLd } from "@/components/JsonLd";

/** Visible trail plus the matching search data. The last item is the current page. */
export function Breadcrumbs({ items, className = "" }: { items: { name: string; url: string }[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={`text-[13px] text-muted ${className}`}>
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
        {items.map((it, i) => (
          <li key={it.url} className="flex items-center gap-1.5">
            {i > 0 && <span aria-hidden>/</span>}
            {i < items.length - 1 ? (
              <Link href={it.url} className="-my-2 py-2 underline-offset-4 hover:text-ink hover:underline">
                {it.name}
              </Link>
            ) : (
              <span aria-current="page" className="text-ink">
                {it.name}
              </span>
            )}
          </li>
        ))}
      </ol>
      <JsonLd data={breadcrumbLd(items)} />
    </nav>
  );
}
