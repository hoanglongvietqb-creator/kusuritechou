import { NextResponse } from "next/server";
import { and, asc, eq, gte } from "drizzle-orm";
import { requireUser } from "@/lib/api-auth";
import { db } from "@/lib/db";
import { doseSnoozes, medications, medLogs } from "@/lib/db/schema";
import { medErrorMessage, medSchema } from "@/lib/med-schema";
import { addDays, nextScheduledDate } from "@/lib/med-schedule";
import { formatTokyo } from "@/lib/timezone";
import {
  getDoseOccurrences,
  getVisibleDoses,
  normalizeScheduleTimes,
  startOfYesterdayTokyo,
} from "@/lib/med-slots";

export async function GET() {
  const authResult = await requireUser();
  if ("error" in authResult) return authResult.error;

  const now = new Date();
  const [list, logs, snoozes] = await Promise.all([
    db
      .select()
      .from(medications)
      .where(eq(medications.userId, authResult.userId))
      .orderBy(asc(medications.createdAt)),
    db
      .select()
      .from(medLogs)
      .where(
        and(
          eq(medLogs.userId, authResult.userId),
          gte(medLogs.takenAt, startOfYesterdayTokyo(now))
        )
      ),
    db
      .select()
      .from(doseSnoozes)
      .where(
        and(
          eq(doseSnoozes.userId, authResult.userId),
          gte(doseSnoozes.until, startOfYesterdayTokyo(now))
        )
      ),
  ]);

  const today = formatTokyo(now, "yyyy-MM-dd");
  return NextResponse.json(
    list.map((med) => {
      const { times, invalid } = normalizeScheduleTimes(med.scheduleTimes);
      const doses = getVisibleDoses(
        getDoseOccurrences(med, logs, now, snoozes),
        med.createdAt,
        now
      );
      return {
        ...med,
        scheduleTimes: times,
        hasInvalidTimes: invalid.length > 0 || times.length === 0,
        doses,
        nextDate: nextScheduledDate(med, addDays(today, 1)),
        // Kept in the main list while last night's dose can still be logged.
        ended: !!med.endDate && med.endDate < today && doses.length === 0,
      };
    })
  );
}

export async function POST(req: Request) {
  const authResult = await requireUser();
  if ("error" in authResult) return authResult.error;

  const body = await req.json();
  const parsed = medSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: medErrorMessage(parsed.error) },
      { status: 400 }
    );
  }

  const [created] = await db
    .insert(medications)
    .values({
      ...parsed.data,
      userId: authResult.userId,
      // Set here: the column default uses the DB session's timezone.
      createdAt: new Date(),
    })
    .returning();

  return NextResponse.json(created, { status: 201 });
}
