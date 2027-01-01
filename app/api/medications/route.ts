import { NextResponse } from "next/server";
import { and, asc, eq, gte } from "drizzle-orm";
import { requireUser } from "@/lib/api-auth";
import { db } from "@/lib/db";
import { medications, medLogs } from "@/lib/db/schema";
import { medSchema } from "@/lib/med-schema";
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
  const [list, logs] = await Promise.all([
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
  ]);

  return NextResponse.json(
    list.map((med) => {
      const { times, invalid } = normalizeScheduleTimes(med.scheduleTimes);
      return {
        ...med,
        scheduleTimes: times,
        hasInvalidTimes: invalid.length > 0 || times.length === 0,
        doses: getVisibleDoses(
          getDoseOccurrences(med, logs, now),
          med.createdAt,
          now
        ),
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
    return NextResponse.json({ error: "入力が無効です" }, { status: 400 });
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
