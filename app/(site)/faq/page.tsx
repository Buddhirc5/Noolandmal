import { pageMeta } from "@/lib/seo";
import { PageHeader } from "@/components/ui/PageHeader";
import { Faq } from "@/components/ui/Faq";
import { CtaBand } from "@/components/ui/CtaBand";
import { JsonLd, faqLd } from "@/components/JsonLd";
import { faqs } from "@/data/faq";

export const metadata = pageMeta({
  title: "FAQ: prices, timing, measurements & payment",
  description: "Answers about made-to-order dresses at Nool & Mal: what they cost, how long they take, how we measure you, how to pay and where we deliver.",
  path: "/faq",
});

export default function FaqPage() {
  return (
    <div className="container-x py-12 md:py-16">
      <PageHeader eyebrow="FAQ" title="Questions, answered" sub="Can't find what you need? Message us on WhatsApp — a real person replies." />
      <div className="mt-10 max-w-3xl">
        <Faq items={faqs} />
      </div>
      <JsonLd data={faqLd(faqs)} />
      <CtaBand />
    </div>
  );
}
