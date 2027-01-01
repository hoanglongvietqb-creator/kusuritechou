import { z } from "zod";

export const MAX_TRIPS = 20;
/** The reminder job runs every 5 minutes, so this always leaves time to go. */
export const REMIND_BEFORE_MINUTES = 10;

const station = z.string().trim().min(1).max(40);

export const tripSchema = z.object({
  from: station,
  to: station,
  trainAt: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  walkMinutes: z.number().int().min(0).max(180),
  /** 0 = Sunday. The days on which you leave home. */
  weekdays: z
    .array(z.number().int().min(0).max(6))
    .min(1)
    .transform((days) => [...new Set(days)].sort()),
  remind: z.boolean(),
});

export type Trip = z.infer<typeof tripSchema> & { id: string };

const DAY = 24 * 60;
const toMinutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
const pad = (n: number) => String(n).padStart(2, "0");

/** When to go out of the door; a 00:10 train may mean 23:55. */
export function leaveAt(trip: Pick<Trip, "trainAt" | "walkMinutes">): string {
  const m = (toMinutes(trip.trainAt) - trip.walkMinutes + DAY) % DAY;
  return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
}

export type NextLeave = { date: string; time: string; minutes: number };

/** The next time to leave, from "yyyy-MM-dd" and "HH:mm" in Tokyo. */
export function nextLeave(
  trip: Pick<Trip, "trainAt" | "walkMinutes" | "weekdays">,
  today: string,
  now: string
): NextLeave {
  const time = leaveAt(trip);
  for (let ahead = 0; ; ahead++) {
    const d = new Date(`${today}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + ahead);
    const minutes = ahead * DAY + toMinutes(time) - toMinutes(now);
    // A week ahead always matches: there is at least one weekday.
    if (ahead > 7) throw new Error("trip without weekdays");
    if (minutes >= 0 && trip.weekdays.includes(d.getUTCDay())) {
      return { date: d.toISOString().slice(0, 10), time, minutes };
    }
  }
}
