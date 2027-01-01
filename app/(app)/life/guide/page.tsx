"use client";

import { useState } from "react";
import Link from "next/link";
import { LinkList } from "@/components/guide/LinkList";
import { askUrl } from "@/components/life/ModuleCards";
import { Input } from "@/components/ui/input";
import { ARTICLES } from "@/lib/guide/articles";
import { searchArticles } from "@/lib/guide/search";
import { SITUATIONS } from "@/lib/guide/situations";
import { TOPICS, type Article } from "@/lib/guide/types";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { useGuideChecks } from "@/lib/use-guide-checks";

export default function GuidePage() {
  const { t, locale } = useLocale();
  const { checks } = useGuideChecks();
  const [query, setQuery] = useState("");

  const asked = query.trim();
  const found = searchArticles(ARTICLES, query);
  const rows = (list: Article[]) =>
    list.map((a) => ({
      href: `/life/guide/${a.id}`,
      title: a.title[locale],
      note: a.lead[locale],
    }));

  return (
    <div className="space-y-6">
      <div>
        <Link href="/life" className="text-sm text-muted">
          ← {t.nav.life}
        </Link>
        <h1 className="mt-2 text-2xl font-bold">{t.guide.title}</h1>
      </div>
      <label className="block text-sm font-medium">
        {t.guide.search}
        <Input
          type="search"
          className="mt-1"
          maxLength={60}
          placeholder={t.guide.searchHint}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>

      {asked ? (
        <div className="space-y-3">
          {found.length > 0 ? (
            <LinkList rows={rows(found)} />
          ) : (
            <p role="status">{t.guide.none(asked)}</p>
          )}
          <Link
            href={askUrl(asked)}
            className="inline-flex min-h-11 items-center rounded-full border border-border bg-surface-elevated px-4 text-sm font-medium"
          >
            {t.guide.ask}
          </Link>
        </div>
      ) : (
        <>
          <section aria-labelledby="situations" className="space-y-2">
            <h2 id="situations" className="font-bold">
              {t.guide.situations}
            </h2>
            <LinkList
              rows={SITUATIONS.map((s) => {
                const done = s.todos.filter((todo) => checks?.includes(todo.id)).length;
                return {
                  href: `/life/guide/todo/${s.id}`,
                  title: s.title[locale],
                  note: done > 0 ? t.guide.progress(done, s.todos.length) : s.lead[locale],
                };
              })}
            />
          </section>
          {TOPICS.map((topic) => (
            <section key={topic} aria-labelledby={`topic-${topic}`} className="space-y-2">
              <h2 id={`topic-${topic}`} className="font-bold">
                {t.guide.topics[topic]}
              </h2>
              <LinkList rows={rows(ARTICLES.filter((a) => a.topic === topic))} />
            </section>
          ))}
        </>
      )}
    </div>
  );
}
