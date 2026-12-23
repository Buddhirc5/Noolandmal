"use client";
import { createContext, startTransition, useCallback, useContext, useEffect, useState } from "react";
import { EN, isLocale, loadDict, LOCALE_COOKIE, type Dict, type MessageKey } from "@/lib/i18n";
import type { Locale } from "@/config/site";

const Ctx = createContext<{ dict: Dict; locale: Locale; setLocale: (l: Locale) => void }>({ dict: EN, locale: "en", setLocale: () => {} });

/**
 * Pages are built once in English (so they can be served instantly from the CDN);
 * the chosen language is applied on the visitor's device.
 */
export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<{ dict: Dict; locale: Locale }>({ dict: EN, locale: "en" });

  const apply = useCallback(async (locale: Locale) => {
    const dict = await loadDict(locale);
    document.documentElement.lang = locale;
    startTransition(() => setState({ dict, locale }));
  }, []);

  useEffect(() => {
    const saved = document.cookie.match(new RegExp(`(?:^|; )${LOCALE_COOKIE}=(\\w+)`))?.[1];
    if (isLocale(saved) && saved !== "en") void apply(saved);
  }, [apply]);

  const setLocale = useCallback(
    (l: Locale) => {
      document.cookie = `${LOCALE_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`;
      void apply(l);
    },
    [apply],
  );
  return <Ctx.Provider value={{ ...state, setLocale }}>{children}</Ctx.Provider>;
}

export function useT() {
  const { dict } = useContext(Ctx);
  return (k: MessageKey) => dict[k] ?? k;
}
export const useLocale = (): Locale => useContext(Ctx).locale;
export const useSetLocale = () => useContext(Ctx).setLocale;
