"use client";

import { garbageLabel, nextCollections, type Garbage } from "@/lib/garbage";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { cn } from "@/lib/utils";

export function NextGarbage({
  garbage,
  today,
  days,
}: {
  garbage: Garbage[];
  today: string;
  days?: number;
}) {
  const { t, locale } = useLocale();
  const next = nextCollections(garbage, today);
  if (next.length === 0) return <p className="text-sm text-muted">{t.garbage.none}</p>;
  const date = new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "ja-JP", {
    weekday: "short",
    month: "numeric",
    day: "numeric",
    timeZone: "UTC",
  });
  return (
    <ul className="space-y-1">
      {next.slice(0, days).map((d) => (
        <li key={d.date} className={cn("flex gap-3 text-sm", d.ahead < 2 && "font-bold")}>
          <span className="w-24 shrink-0">
            {d.ahead === 0
              ? t.garbage.today
              : d.ahead === 1
                ? t.garbage.tomorrow
                : date.format(new Date(`${d.date}T00:00:00Z`))}
          </span>
          <span className="min-w-0 break-words">
            {d.items.map((g) => garbageLabel(g.kind, locale)).join(", ")}
          </span>
        </li>
      ))}
    </ul>
  );
}
