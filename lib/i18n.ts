import en, { type MessageKey } from "@/messages/en";
import type { Locale } from "@/config/site";

export type { MessageKey };
export const LOCALE_COOKIE = "nm_lang";
export const LOCALE_NAMES: Record<Locale, string> = { en: "English", si: "සිංහල", ta: "தமிழ்" };
export type Dict = Record<MessageKey, string>;
export const EN = en as Dict;

export function isLocale(v: unknown): v is Locale {
  return v === "en" || v === "si" || v === "ta";
}

/** Sinhala and Tamil are only downloaded by people who choose them. Missing lines fall back to English. */
export async function loadDict(locale: Locale): Promise<Dict> {
  if (locale === "si") return { ...EN, ...(await import("@/messages/si")).default };
  if (locale === "ta") return { ...EN, ...(await import("@/messages/ta")).default };
  return EN;
}
