import { z } from "zod";
import type { Locale } from "@/lib/profile";

export const MAX_GARBAGE = 30;
/** Evening before, in Tokyo: late enough to be home, early enough to sort. */
export const GARBAGE_REMIND_FROM_HOUR = 20;

/** Saved as the key, so the label follows the language; other names are kept as typed. */
export const GARBAGE_KINDS = {
  burnable: { ja: "燃えるごみ", vi: "Rác cháy được" },
  nonburnable: { ja: "燃えないごみ", vi: "Rác không cháy" },
  plastic: { ja: "プラスチック", vi: "Nhựa" },
  pet: { ja: "ペットボトル", vi: "Chai nhựa PET" },
  bottles_cans: { ja: "びん・缶", vi: "Chai thủy tinh, lon" },
  paper: { ja: "古紙・段ボール", vi: "Giấy, bìa các-tông" },
  cloth: { ja: "古着・布", vi: "Quần áo, vải" },
} as const satisfies Record<string, Record<Locale, string>>;

export function garbageLabel(kind: string, locale: Locale): string {
  return Object.hasOwn(GARBAGE_KINDS, kind)
    ? GARBAGE_KINDS[kind as keyof typeof GARBAGE_KINDS][locale]
    : kind;
}

const numbers = (min: number, max: number) =>
  z
    .array(z.number().int().min(min).max(max))
    .transform((list) => [...new Set(list)].sort());

export const garbageSchema = z.object({
  kind: z.string().trim().min(1).max(40),
  /** 0 = Sunday. */
  weekdays: numbers(0, 6).refine((list) => list.length > 0),
  /** 1st to 5th such weekday of the month; empty means every week. */
  weeks: numbers(1, 5),
  remind: z.boolean(),
});

export type Garbage = z.infer<typeof garbageSchema> & { id: string };

export function addDays(day: string, by: number): string {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + by);
  return d.toISOString().slice(0, 10);
}

/** `day` is "yyyy-MM-dd". */
export function isCollected(g: Pick<Garbage, "weekdays" | "weeks">, day: string): boolean {
  const weekday = new Date(`${day}T00:00:00Z`).getUTCDay();
  const week = Math.ceil(Number(day.slice(8)) / 7);
  return g.weekdays.includes(weekday) && (g.weeks.length === 0 || g.weeks.includes(week));
}

/** The next days with a collection, from today on. */
export function nextCollections<T extends Pick<Garbage, "weekdays" | "weeks">>(
  list: T[],
  today: string,
  days = 7
): { date: string; ahead: number; items: T[] }[] {
  return Array.from({ length: days }, (_, ahead) => {
    const date = addDays(today, ahead);
    return { date, ahead, items: list.filter((g) => isCollected(g, date)) };
  }).filter((d) => d.items.length > 0);
}
