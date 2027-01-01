import { z } from "zod";
import { MAX_INTERVAL_DAYS, nextScheduledDate } from "@/lib/med-schedule";
import { normalizeScheduleTimes } from "@/lib/med-slots";

export const medSchema = z
  .object({
  name: z.string().trim().min(1),
  dosage: z.string().trim().min(1),
  scheduleTimes: z
    .array(z.string().max(100))
    .max(24)
    .transform((raw, ctx) => {
      const { times, invalid } = normalizeScheduleTimes(raw);
      if (invalid.length > 0 || times.length === 0) {
        ctx.addIssue({ code: "custom", message: "服用時間が正しくありません" });
        return z.NEVER;
      }
      return times;
    }),
  foodTiming: z.enum(["before_meal", "after_meal", "empty_stomach", "any"]),
  contraindications: z.string().optional(),
  startDate: z.iso.date().nullish(),
  endDate: z.iso.date().nullish(),
  weekdays: z
    .array(z.number().int().min(0).max(6))
    .min(1)
    .transform((days) => [...new Set(days)].sort())
    .nullish(),
  intervalDays: z.number().int().min(2).max(MAX_INTERVAL_DAYS).nullish(),
})
  .superRefine((med, ctx) => {
    const fail = (message: string) => ctx.addIssue({ code: "custom", message });
    const { startDate, endDate, weekdays, intervalDays } = med;
    if (weekdays && intervalDays) return fail("飲む日の設定が正しくありません");
    if (intervalDays && !startDate) return fail("開始日を設定してください");
    if (!startDate || !endDate) return;
    if (endDate < startDate) return fail("終了日は開始日以降にしてください");
    const schedule = {
      startDate,
      endDate,
      weekdays: weekdays ?? null,
      intervalDays: intervalDays ?? null,
    };
    if (!nextScheduledDate(schedule, startDate)) {
      fail("この期間には飲む日がありません");
    }
  });

/** Our own messages are safe to show; zod's built-in ones are not in Japanese. */
export function medErrorMessage(error: z.ZodError): string {
  return (
    error.issues.find((i) => i.code === "custom")?.message ?? "入力が無効です"
  );
}
