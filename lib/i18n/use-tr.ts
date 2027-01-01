"use client";

import { useCallback } from "react";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { translate } from "@/lib/i18n/translate";

export function useTr() {
  const { locale } = useLocale();
  const tr = useCallback(
    (ja: string, ...args: (string | number)[]) => translate(locale, ja, ...args),
    [locale]
  );
  return { tr, locale };
}
