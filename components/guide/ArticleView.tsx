"use client";

import Link from "next/link";
import { PhoneCard } from "@/components/guide/PhoneCard";
import { Sources } from "@/components/guide/Sources";
import { askUrl } from "@/components/life/ModuleCards";
import { CHECKED_ON } from "@/lib/guide/articles";
import type { Article } from "@/lib/guide/types";
import { useLocale } from "@/lib/i18n/LocaleProvider";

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
                <PhoneCard phone={phone} />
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
