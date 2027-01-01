import { z } from "zod";
import { addDays } from "@/lib/garbage";

export const MAX_REMINDERS = 100;
export const REMIND_FROM_HOUR = 9;
/** Days before the deadline on which a push goes out. */
export const REMIND_DAYS = [3, 1, 0] as const;

export const reminderSchema = z.object({
  title: z.string().trim().min(1).max(120),
  dueOn: z.iso.date(),
});
export type Reminder = z.infer<typeof reminderSchema> & { id: string };

/** The latest reminding day that has come; null before the first and after the deadline. */
export function reminderStage(dueOn: string, today: string): string | null {
  if (today > dueOn) return null;
  const come = REMIND_DAYS.map((n) => addDays(dueOn, -n)).filter((day) => day <= today);
  return come.at(-1) ?? null;
}

/** Negative once the deadline has passed. */
export function daysLeft(dueOn: string, today: string): number {
  return Math.round((Date.parse(dueOn) - Date.parse(today)) / 86_400_000);
}
