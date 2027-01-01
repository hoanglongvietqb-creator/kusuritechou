import "server-only";
import { and, eq, gte } from "drizzle-orm";
import { db } from "@/lib/db";
import { doseSnoozes, medications, medLogs } from "@/lib/db/schema";
import {
  getDoseOccurrences,
  getVisibleDoses,
  startOfYesterdayTokyo,
} from "@/lib/med-slots";

/**
 * The user's medication and the given dose of it, if it can be acted on now.
 * `med` is null when it is not theirs, `dose` when the slot is out of date.
 */
export async function findVisibleDose(
  userId: string,
  medicationId: string,
  slot: { slotDate: string; slotTime: string },
  now: Date
) {
  const since = startOfYesterdayTokyo(now);
  const [[med], logs, snoozes] = await Promise.all([
    db
      .select()
      .from(medications)
      .where(
        and(eq(medications.id, medicationId), eq(medications.userId, userId))
      )
      .limit(1),
    db
      .select()
      .from(medLogs)
      .where(
        and(
          eq(medLogs.medicationId, medicationId),
          eq(medLogs.userId, userId),
          gte(medLogs.takenAt, since)
        )
      ),
    db
      .select()
      .from(doseSnoozes)
      .where(
        and(
          eq(doseSnoozes.medicationId, medicationId),
          eq(doseSnoozes.userId, userId),
          gte(doseSnoozes.until, since)
        )
      ),
  ]);
  if (!med) return { med: null, logs, dose: null };

  const dose =
    getVisibleDoses(
      getDoseOccurrences(med, logs, now, snoozes),
      med.createdAt,
      now
    ).find((d) => d.date === slot.slotDate && d.time === slot.slotTime) ?? null;
  return { med, logs, dose };
}
