import { CITY_CHECKED_ON } from "@/lib/city/cities";
import { guideOf } from "@/lib/city/find";
import type { Locale, Profile } from "@/lib/profile";

/** The person's city page as plain text for the assistant; null without one. */
export function cityText(p: Pick<Profile, "prefecture" | "city">, locale: Locale): string | null {
  const c = guideOf(p);
  if (!c) return null;
  const vi = locale === "vi";
  return [
    `${c.name[locale]} (${vi ? "kiểm tra ngày" : "確認日"} ${CITY_CHECKED_ON})`,
    ...c.help.map((h) => `- ${h.name[locale]}: ${h.number}. ${h.hours[locale]} ${h.place[locale]}`),
    ...c.tips.map((t) => `- ${t[locale]}`),
    ...c.events.map(
      (e) => `- ${vi ? `Tháng ${e.month}` : `${e.month}月`}: ${e.name[locale]}. ${e.note[locale]}`
    ),
    ...[...c.food, ...c.history].map((t) => `- ${t[locale]}`),
  ].join("\n");
}
