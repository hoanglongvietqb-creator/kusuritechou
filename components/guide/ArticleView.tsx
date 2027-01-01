"use client";

import Link from "next/link";
import { ExternalLink, Phone } from "lucide-react";
import { askUrl } from "@/components/life/ModuleCards";
import { telHref } from "@/lib/emergency";
import { CHECKED_ON } from "@/lib/guide/articles";
import type { Article, Source } from "@/lib/guide/types";
import { useLocale } from "@/lib/i18n/LocaleProvider";

function Sources({ list }: { list: Source[] }) {
  const { locale } = useLocale();
  return (
    <ul className="mt-1">
      {list.map((source) => (
        <li key={source.url}>
          <a
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-1.5 text-sm underline"
          >
            {source.name[locale]}
            <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden />
          </a>
        </li>
      ))}
    </ul>
  );
}

export function ArticleView({ article }: { article: Article }) {
  const { t, locale } = useLocale();
  const title = article.title[locale];
  const checked = new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "ja-JP", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(`${CHECKED_ON}T00:00:00Z`));

  return (
    <article className="space-y-6">
      <div>
        <Link href="/life/guide" className="text-sm text-muted">
          ← {t.guide.title}
        </Link>
        <h1 className="mt-2 text-2xl font-bold">{title}</h1>
        <p className="mt-2">{article.lead[locale]}</p>
      </div>

      {article.sections.map((section) => (
        <section key={section.title.ja}>
          <h2 className="text-lg font-bold">{section.title[locale]}</h2>
          <ul className="mt-2 list-disc space-y-2 pl-5 leading-relaxed marker:text-muted">
            {section.points.map((point) => (
              <li key={point.ja}>{point[locale]}</li>
            ))}
          </ul>
        </section>
      ))}

      {article.phones && (
        <section>
          <h2 className="text-lg font-bold">{t.guide.phones}</h2>
          <ul className="mt-2 space-y-2">
            {article.phones.map((phone) => (
              <li key={phone.number}>
                <a
                  href={telHref(phone.number)}
                  className="flex min-h-14 items-center gap-3 rounded-2xl border border-border bg-surface-elevated px-4 py-3"
                >
                  <Phone className="h-5 w-5 shrink-0 text-water-dark" aria-hidden />
                  <span className="min-w-0">
                    <span className="block font-medium">{phone.name[locale]}</span>
                    <span className="block text-lg font-bold">{phone.number}</span>
                    <span className="block text-sm text-muted">{phone.hours[locale]}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Link
        href={askUrl(t.guide.askAbout(title))}
        className="inline-flex min-h-11 items-center rounded-full border border-border bg-surface-elevated px-4 text-sm font-medium"
      >
        {t.guide.ask}
      </Link>

      <section className="border-t border-border pt-4">
        <h2 className="text-sm font-bold">{t.guide.sources}</h2>
        <Sources list={article.sources} />
        <p className="mt-2 text-sm text-muted">{t.guide.checked(checked)}</p>
        {article.more && (
          <>
            <h2 className="mt-4 text-sm font-bold">{t.guide.more}</h2>
            <Sources list={article.more} />
          </>
        )}
      </section>
    </article>
  );
}
