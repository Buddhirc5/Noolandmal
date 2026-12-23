"use client";
import { Accent } from "@/components/ui/Accent";
import { ScrollWords } from "@/components/motion/ScrollWords";
import type { MessageKey } from "@/lib/i18n";
import { useT } from "./I18nProvider";

/** One translated line of text (with *accent* words in italic serif). */
export function T({ k }: { k: MessageKey }) {
  return <Accent text={useT()(k)} />;
}

export function TScrollWords({ k, className }: { k: MessageKey; className?: string }) {
  const text = useT()(k);
  return <ScrollWords key={text} text={text} className={className} />;
}
