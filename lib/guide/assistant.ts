import { ARTICLES, CHECKED_ON } from "@/lib/guide/articles";
import { SITUATIONS } from "@/lib/guide/situations";
import type { Locale } from "@/lib/profile";

/** What the assistant may open: articles, and to-do lists as "todo/…". Also the end of their address. */
type Page = { id: string; title: string; lead: string; body: () => string };

function pages(locale: Locale): Page[] {
  return [
    ...ARTICLES.map((a) => ({
      id: a.id,
      title: a.title[locale],
      lead: a.lead[locale],
      body: () =>
        [
          ...a.sections.flatMap((s) => [
            `${s.title[locale]}:`,
            ...s.points.map((p) => `- ${p[locale]}`),
          ]),
          ...(a.phones ?? []).map(
            (p) => `- ${p.name[locale]}: ${p.number} (${p.hours[locale]})`
          ),
        ].join("\n"),
    })),
    ...SITUATIONS.map((s) => ({
      id: `todo/${s.id}`,
      title: s.title[locale],
      lead: s.lead[locale],
      body: () =>
        s.todos
          .map((t) => `- ${t.title[locale]}${t.due ? ` (${t.due[locale]})` : ""}`)
          .join("\n"),
    })),
  ];
}

export const GUIDE_IDS = pages("ja").map((p) => p.id);
/** More would bury the answer. */
const MAX_PAGES = 3;

export function guideIndex(locale: Locale): string {
  return pages(locale)
    .map((p) => `- ${p.id}: ${p.title}. ${p.lead}`)
    .join("\n");
}

/** The pages asked for; anything that is not in the guide is left out. */
export function openGuide(ids: unknown, locale: Locale) {
  const wanted = Array.isArray(ids) ? ids : [ids];
  return pages(locale)
    .filter((p) => wanted.includes(p.id))
    .slice(0, MAX_PAGES)
    .map((p) => ({
      id: p.id,
      title: p.title,
      text: `${p.title} (${CHECKED_ON})\n${p.lead}\n${p.body()}`,
    }));
}
