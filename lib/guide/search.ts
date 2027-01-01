import type { Article } from "@/lib/guide/types";

/** "Dia chi" finds "Địa chỉ": many people type Vietnamese without marks. */
export function plain(text: string): string {
  return (
    text
      .toLowerCase()
      .normalize("NFD")
      // Latin marks only; the marks of が and ぱ carry meaning.
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .normalize("NFKC")
  );
}

/** Looks in both languages: a word on a Japanese letter finds the Vietnamese article. */
export function searchArticles(articles: Article[], query: string): Article[] {
  const words = plain(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return articles;
  const hits = (text: string) => words.every((w) => text.includes(w));
  const inTitle: Article[] = [];
  const inBody: Article[] = [];
  for (const a of articles) {
    const title = plain(`${a.title.vi} ${a.title.ja}`);
    const body = [a.lead, ...a.sections.flatMap((s) => [s.title, ...s.points])]
      .map((t) => `${t.vi} ${t.ja}`)
      .join(" ");
    if (hits(title)) inTitle.push(a);
    else if (hits(`${title} ${plain(body)}`)) inBody.push(a);
  }
  return [...inTitle, ...inBody];
}
