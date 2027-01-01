import { ARTICLES, CHECKED_ON } from "@/lib/guide/articles";
import { SITUATIONS } from "@/lib/guide/situations";
import { cityText } from "@/lib/city/assistant";
import { guideOf } from "@/lib/city/find";
import type { Locale, Profile } from "@/lib/profile";

/** What the assistant may open: articles, and to-do lists as "todo/…". Also the end of their address. */
type Page = { id: string; href: string; title: string; lead: string; body: () => string };
export type Reader = Pick<Profile, "locale" | "prefecture" | "city">;

const CITY_LEAD: Record<Locale, string> = {
  ja: "相談窓口の電話、粗大ごみの申し込み、役所の時間、祭り、歴史、名物。",
  vi: "Số điện thoại tư vấn, đặt bỏ đồ lớn, giờ mở tòa thị chính, lễ hội, lịch sử, đặc sản.",
};

/** The page of the person's own city, if there is one. */
function cityPage(reader: Reader): Page[] {
  const { locale } = reader;
  const text = cityText(reader, locale);
  const city = guideOf(reader);
  if (!text || !city) return [];
  return [
    {
      id: "city",
      href: "/life/city",
      title: city.name[locale],
      lead: CITY_LEAD[locale],
      body: () => text,
    },
  ];
}

function pages(reader: Reader): Page[] {
  const { locale } = reader;
  return [
    ...cityPage(reader),
    ...ARTICLES.map((a) => ({
      id: a.id,
      href: `/life/guide/${a.id}`,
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
      href: `/life/guide/todo/${s.id}`,
      title: s.title[locale],
      lead: s.lead[locale],
      body: () =>
        s.todos
          .map((t) => `- ${t.title[locale]}${t.due ? ` (${t.due[locale]})` : ""}`)
          .join("\n"),
    })),
  ];
}

export const guideIds = (reader: Reader) => pages(reader).map((p) => p.id);
/** More would bury the answer. */
const MAX_PAGES = 3;

export function guideIndex(reader: Reader): string {
  return pages(reader)
    .map((p) => `- ${p.id}: ${p.title}. ${p.lead}`)
    .join("\n");
}

/** The pages asked for; anything that is not in the guide is left out. */
export function openGuide(ids: unknown, reader: Reader) {
  const wanted = Array.isArray(ids) ? ids : [ids];
  return pages(reader)
    .filter((p) => wanted.includes(p.id))
    .slice(0, MAX_PAGES)
    .map((p) => ({
      href: p.href,
      title: p.title,
      text: `${p.title} (${CHECKED_ON})\n${p.lead}\n${p.body()}`,
    }));
}
