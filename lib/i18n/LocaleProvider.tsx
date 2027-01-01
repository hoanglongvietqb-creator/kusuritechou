"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { MESSAGES } from "@/lib/i18n/messages";
import { LOCALES, type Locale } from "@/lib/profile";

const STORAGE_KEY = "locale";

const LocaleContext = createContext<{
  locale: Locale;
  setLocale: (locale: Locale) => void;
}>({ locale: "ja", setLocale: () => {} });

/** The account decides the language; this device remembers it for the login page. */
export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setState] = useState<Locale>("ja");

  const setLocale = useCallback((next: Locale) => {
    setState(next);
    document.documentElement.lang = next;
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage can be blocked; the choice then lasts until the page closes.
    }
  }, []);

  useEffect(() => {
    try {
      const saved = LOCALES.find((l) => l === localStorage.getItem(STORAGE_KEY));
      if (saved) setLocale(saved);
      else if (navigator.language.startsWith("vi")) setLocale("vi");
    } catch {
      // Same as above.
    }
  }, [setLocale]);

  return (
    <LocaleContext.Provider value={{ locale, setLocale }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  const context = useContext(LocaleContext);
  return { ...context, t: MESSAGES[context.locale] };
}
