"use client";

import Link from "next/link";
import { CityView } from "@/components/city/CityView";
import { LinkList } from "@/components/guide/LinkList";
import { Sources } from "@/components/guide/Sources";
import { CITY_GUIDES } from "@/lib/city/cities";
import type { CityGuide } from "@/lib/city/types";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { PREFECTURE_LABEL, webSearchUrl, type Prefecture } from "@/lib/profile";

type Props = {
  guide: CityGuide | null;
  /** What the person typed in their profile. */
  typed: string | null;
  prefecture: Prefecture | null;
};

export function CityHome({ guide, typed, prefecture }: Props) {
  const { t, locale } = useLocale();
  const place = `${prefecture ? PREFECTURE_LABEL[prefecture].ja : ""} ${typed ?? ""}`.trim();
  return (
    <div className="space-y-6">
      <Link href="/life" className="text-sm text-muted">
        ← {t.nav.life}
      </Link>
      {guide ? (
        <CityView city={guide} />
      ) : (
        <div>
          <h1 className="text-2xl font-bold">{t.city.title}</h1>
          <p className="mt-2">{typed ? t.city.none(typed) : t.city.noCity}</p>
          {typed ? (
            <Sources
              list={[
                {
                  name: { vi: t.city.search, ja: t.city.search },
                  url: webSearchUrl(`${place} 役所 外国人相談 窓口`),
                },
              ]}
            />
          ) : (
            <Link href="/me" className="inline-flex min-h-11 items-center text-sm underline">
              {t.addInfo}
            </Link>
          )}
        </div>
      )}
      <section className="space-y-2">
        <h2 className="text-lg font-bold">{guide ? t.city.others : t.city.all}</h2>
        <LinkList
          rows={CITY_GUIDES.filter((c) => c.id !== guide?.id).map((c) => ({
            href: `/life/city/${c.id}`,
            title: c.name[locale],
            note: PREFECTURE_LABEL[c.prefecture][locale],
          }))}
        />
      </section>
    </div>
  );
}
