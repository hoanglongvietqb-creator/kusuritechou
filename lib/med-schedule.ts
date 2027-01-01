import { translate } from "@/lib/i18n/translate";
import type { Locale } from "@/lib/profile";

const DAY = 24 * 60 * 60 * 1000;

export const MAX_INTERVAL_DAYS = 90;

/** Monday first, as shown in the UI; values match Date#getUTCDay. */
export const WEEKDAYS = [
  { value: 1, label: "月" },
  { value: 2, label: "火" },
  { value: 3, label: "水" },
  { value: 4, label: "木" },
  { value: 5, label: "金" },
  { value: 6, label: "土" },
  { value: 0, label: "日" },
];

/**
 * Which days a medication is taken. Dates are yyyy-MM-dd in Tokyo.
 * With neither weekdays nor intervalDays it is taken every day.
 */
export type DaySchedule = {
  startDate: string | null;
  endDate: string | null;
  weekdays: number[] | null;
  /** Every N days counted from startDate. */
  intervalDays: number | null;
};

// Calendar arithmetic in UTC, so the device's timezone never shifts a date.
const toUtc = (date: string) => Date.parse(`${date}T00:00:00Z`);
const weekdayOf = (date: string) => new Date(toUtc(date)).getUTCDay();

export function addDays(date: string, days: number): string {
  return new Date(toUtc(date) + days * DAY).toISOString().slice(0, 10);
}

export function isScheduledOn(s: DaySchedule, date: string): boolean {
  if (s.startDate && date < s.startDate) return false;
  if (s.endDate && date > s.endDate) return false;
  if (s.weekdays) return s.weekdays.includes(weekdayOf(date));
  if (s.intervalDays && s.startDate) {
    return ((toUtc(date) - toUtc(s.startDate)) / DAY) % s.intervalDays === 0;
  }
  return true;
}

/** First day on or after `from` that the medication is taken. */
export function nextScheduledDate(s: DaySchedule, from: string): string | null {
  let date = s.startDate && s.startDate > from ? s.startDate : from;
  for (let i = 0; i < MAX_INTERVAL_DAYS; i++) {
    if (isScheduledOn(s, date)) return date;
    date = addDays(date, 1);
  }
  return null;
}

/** "2027-01-04" -> "1/4(月)" */
export function formatDate(date: string, locale: Locale = "ja"): string {
  const [, m, d] = date.split("-").map(Number);
  const day = WEEKDAYS.find((w) => w.value === weekdayOf(date))?.label ?? "";
  return locale === "vi"
    ? `${translate(locale, day)} ${d}/${m}`
    : `${m}/${d}(${day})`;
}

/** e.g. "月・水・金 · 1/4(月)〜1/10(日)" */
export function describeSchedule(
  s: DaySchedule,
  locale: Locale = "ja"
): string {
  const days = s.weekdays
    ? WEEKDAYS.filter((w) => s.weekdays!.includes(w.value))
        .map((w) => translate(locale, w.label))
        .join(locale === "vi" ? ", " : "・")
    : s.intervalDays
      ? translate(locale, "{0}日ごと", s.intervalDays)
      : translate(locale, "毎日");
  if (!s.startDate && !s.endDate) return days;
  const start = s.startDate ? formatDate(s.startDate, locale) : "";
  const end = s.endDate ? formatDate(s.endDate, locale) : "";
  if (locale === "vi") {
    return [days, start && `từ ${start}`, end && `đến ${end}`]
      .filter(Boolean)
      .join(" ");
  }
  return `${days} · ${start}〜${end}`;
}
