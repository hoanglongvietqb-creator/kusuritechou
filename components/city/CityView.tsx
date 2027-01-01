"use client";

import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { PhoneCard } from "@/components/guide/PhoneCard";
import { Sources } from "@/components/guide/Sources";
import { CITY_CHECKED_ON } from "@/lib/city/cities";
import { fromMonth } from "@/lib/city/events";
import type { CityGuide } from "@/lib/city/types";
import type { Text } from "@/lib/guide/types";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { useTokyoNow } from "@/lib/use-trips";

function Points({ title, list }: { title: string; list: Text[] }) {
  const { locale } = useLocale();
  return (
    <section>
      <h2 className="text-lg font-bold">{title}</h2>
      <ul className="mt-2 list-disc space-y-2 pl-5 leading-relaxed marker:text-muted">
        {list.map((text) => (
          <li key={text.ja}>{text[locale]}</li>
        ))}
      </ul>
    </section>
  );
}

export function CityView({ city }: { city: CityGuide }) {
  const { t, locale } = useLocale();
  const { today } = useTokyoNow();
  const checked = new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "ja-JP", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(`${CITY_CHECKED_ON}T00:00:00Z`));

  return (
    <article className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{city.name[locale]}</h1>
        <p className="mt-2">{city.lead[locale]}</p>
      </div>

      <section>
        <h2 className="text-lg font-bold">{t.city.help}</h2>
        <ul className="mt-2 space-y-2">
          {city.help.map((phone) => (
            <li key={phone.number}>
              <PhoneCard phone={phone} />
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold">{t.city.links}</h2>
        <Sources list={city.links} />
      </section>

      <Points title={t.city.tips} list={city.tips} />

      <section>
        <h2 className="text-lg font-bold">{t.city.events}</h2>
        <ul className="mt-2 divide-y divide-border rounded-2xl border border-border bg-surface-elevated">
          {fromMonth(city.events, Number(today.slice(5, 7))).map((event) => (
            <li key={event.name.ja} className="flex gap-3 px-4 py-3">
              <span className="w-20 shrink-0 font-bold">{t.city.month(event.month)}</span>
              <span className="min-w-0">
                <span className="block font-medium">{event.name[locale]}</span>
                <span className="block text-sm text-muted">{event.note[locale]}</span>
                <a
                  href={event.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${t.city.official}: ${event.name[locale]}`}
                  className="inline-flex min-h-11 items-center gap-1.5 text-sm underline"
                >
                  {t.city.official}
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                </a>
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-sm text-muted">{t.city.eventsNote}</p>
      </section>

      <Points title={t.city.food} list={city.food} />
      <Points title={t.city.history} list={city.history} />

      <section className="border-t border-border pt-4">
        <h2 className="text-sm font-bold">{t.guide.sources}</h2>
        <Sources list={city.sources} />
        <p className="mt-2 text-sm text-muted">{t.guide.checked(checked)}</p>
      </section>
      <Link href="/life/guide" className="inline-flex min-h-11 items-center text-sm underline">
        {t.guide.title}
      </Link>
    </article>
  );
}
