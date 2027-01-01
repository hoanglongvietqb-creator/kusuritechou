"use client";

import { useLocale } from "@/lib/i18n/LocaleProvider";
import { cn } from "@/lib/utils";

/** Monday first, as on a Japanese or Vietnamese timetable. */
export const WEEK = [1, 2, 3, 4, 5, 6, 0];

export function useWeekdayNames() {
  const { locale } = useLocale();
  const names = (weekday: "narrow" | "long") => {
    const format = new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "ja-JP", {
      weekday,
      timeZone: "UTC",
    });
    // 2027-01-03 is a Sunday
    return (day: number) => format.format(new Date(Date.UTC(2027, 0, 3 + day)));
  };
  return { short: names("narrow"), long: names("long") };
}

export const toggle = <T,>(list: T[], value: T): T[] =>
  list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

export function WeekdayPicker({
  value,
  onChange,
}: {
  value: number[];
  onChange: (days: number[]) => void;
}) {
  const names = useWeekdayNames();
  return (
    <div className="mt-2 grid grid-cols-7 gap-1">
      {WEEK.map((day) => {
        const on = value.includes(day);
        return (
          <button
            key={day}
            type="button"
            aria-pressed={on}
            aria-label={names.long(day)}
            onClick={() => onChange(toggle(value, day))}
            className={cn(
              "h-11 rounded-full border text-sm",
              on ? "border-foreground bg-foreground text-white" : "border-border"
            )}
          >
            {names.short(day)}
          </button>
        );
      })}
    </div>
  );
}
