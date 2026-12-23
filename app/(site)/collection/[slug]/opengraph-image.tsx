import { getDesignBundle } from "@/lib/server/catalog";
import { designPhotoDataUri, ogCard, OG_SIZE } from "@/lib/server/og";

export const revalidate = 86400;
export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Nool & Mal design";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const bundle = await getDesignBundle(slug);
  if (!bundle) return ogCard({ eyebrow: "Nool & Mal", title: "Made-to-order dresses", subtitle: "Kotte, Sri Lanka" });
  return ogCard({
    eyebrow: "Choose your colour",
    title: bundle.design.name,
    subtitle: `From LKR ${bundle.design.base_price.toLocaleString("en-LK")} · made to order`,
    image: await designPhotoDataUri(bundle),
  });
}
