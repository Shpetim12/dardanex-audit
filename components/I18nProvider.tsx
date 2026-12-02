"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { DEFAULT_LOCALE, dictionaries, format, isLocale, type Dictionary, type Locale } from "@/lib/i18n";

interface I18nValue {
  locale: Locale;
  t: Dictionary;
  setLocale: (l: Locale) => void;
  f: typeof format;
}

const I18nContext = createContext<I18nValue | null>(null);
const STORAGE_KEY = "dardanex-audit-locale";

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);

  // Pick up ?lang=, a saved choice, or the browser language (after hydration, to avoid mismatches).
  useEffect(() => {
    const fromQuery = new URLSearchParams(window.location.search).get("lang");
    const saved = window.localStorage.getItem(STORAGE_KEY);
    const browser = navigator.language?.slice(0, 2).toLowerCase();
    const next = [fromQuery, saved, browser].find(isLocale);
    if (next) setLocaleState(next);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l);
    try {
      window.localStorage.setItem(STORAGE_KEY, l);
    } catch {
      /* private mode */
    }
  }, []);

  const value = useMemo(() => ({ locale, t: dictionaries[locale], setLocale, f: format }), [locale, setLocale]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside <I18nProvider>");
  return ctx;
}
