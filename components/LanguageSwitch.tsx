"use client";

import { useLocale } from "@/lib/i18n/LocaleProvider";
import type { Locale } from "@/lib/profile";
import { cn } from "@/lib/utils";

const NAMES: Record<Locale, string> = { ja: "日本語", vi: "Tiếng Việt" };

export function LanguageSwitch({ onChange }: { onChange?: (locale: Locale) => void }) {
  const { locale, setLocale, t } = useLocale();
  return (
    <div
      role="group"
      aria-label={t.language}
      className="inline-flex rounded-full bg-foil p-1"
    >
      {(Object.keys(NAMES) as Locale[]).map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          aria-pressed={locale === l}
          onClick={() => {
            setLocale(l);
            onChange?.(l);
          }}
          className={cn(
            "min-h-11 rounded-full px-4 text-sm font-medium",
            locale === l ? "bg-white text-foreground shadow" : "text-muted"
          )}
        >
          {NAMES[l]}
        </button>
      ))}
    </div>
  );
}
