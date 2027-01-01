import { translate } from "@/lib/i18n/translate";
import {
  addDays,
  formatDate,
  isScheduledOn,
  type DaySchedule,
} from "@/lib/med-schedule";
import type { Locale } from "@/lib/profile";

/** Warn while there is still time to visit a clinic or pharmacy. */
export const LOW_STOCK_DAYS = 7;
const LOOKAHEAD_DAYS = 366;

/** What is left of the last count after the doses taken since then. */
export function remainingStock(
  med: { stockCount: number | null; unitsPerDose: number },
  takenSinceCount: number
): number | null {
  if (med.stockCount === null) return null;
  const left = med.stockCount - med.unitsPerDose * takenSinceCount;
  return Math.max(0, Math.round(left * 100) / 100);
}

/**
 * First day on which there is not enough left for every dose; null when it
 * lasts for the rest of the course (or over a year).
 */
export function runOutDate(
  med: DaySchedule & { unitsPerDose: number },
  remaining: number,
  dosesPerDay: number,
  openToday: number,
  today: string
): string | null {
  // The epsilon absorbs float error for thirds and the like.
  let doses = Math.floor(remaining / med.unitsPerDose + 1e-6);
  if (openToday > doses) return today;
  doses -= openToday;
  if (dosesPerDay === 0) return null;
  for (let i = 1; i <= LOOKAHEAD_DAYS; i++) {
    const date = addDays(today, i);
    if (med.endDate && date > med.endDate) return null;
    if (!isScheduledOn(med, date)) continue;
    if (doses < dosesPerDay) return date;
    doses -= dosesPerDay;
  }
  return null;
}

export function isLowStock(runOut: string | null, today: string): boolean {
  return runOut !== null && runOut <= addDays(today, LOW_STOCK_DAYS);
}

export function runOutMessage(
  runOut: string,
  today: string,
  locale: Locale = "ja"
): string {
  return runOut === today
    ? translate(locale, "今日の分が足りません")
    : translate(locale, "{0}に足りなくなります", formatDate(runOut, locale));
}
