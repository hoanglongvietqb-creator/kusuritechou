import { NextResponse } from "next/server";
import { and, asc, between, eq, gte, isNull, lt, or } from "drizzle-orm";
import { z } from "zod";
import { requireUser } from "@/lib/api-auth";
import { db } from "@/lib/db";
import { medications, medLogs } from "@/lib/db/schema";
import { getDoseHistory, monthDates, summarize } from "@/lib/med-history";
import { addDays, describeSchedule } from "@/lib/med-schedule";
import { normalizeScheduleTimes } from "@/lib/med-slots";
import { getLocale } from "@/lib/i18n/server";

const monthSchema = z.string().regex(/^20\d{2}-(0[1-9]|1[0-2])$/);

/** GET ?month=yyyy-MM */
export async function GET(req: Request) {
  const authResult = await requireUser();
  if ("error" in authResult) return authResult.error;

  const month = monthSchema.safeParse(new URL(req.url).searchParams.get("month"));
  if (!month.success) {
    return NextResponse.json({ error: "入力が無効です" }, { status: 400 });
  }

  const dates = monthDates(month.data);
  const first = dates[0];
  const last = dates[dates.length - 1];
  const [meds, logs] = await Promise.all([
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
          or(
            between(medLogs.slotDate, first, last),
            // Logs from before slots were stored
            and(
              isNull(medLogs.slotDate),
              gte(medLogs.takenAt, new Date(`${first}T00:00:00+09:00`)),
              lt(medLogs.takenAt, new Date(`${addDays(last, 1)}T00:00:00+09:00`))
            )
          )
        )
      ),
  ]);

  const locale = await getLocale(authResult.userId);
  const now = new Date();
  const results = meds
    .map((med) => ({ med, doses: getDoseHistory(med, dates, logs, now) }))
    .filter(({ doses }) => doses.length > 0);

  return NextResponse.json({
    month: month.data,
    medications: results.map(({ med, doses }) => ({
      id: med.id,
      name: med.name,
      dosage: med.dosage,
      times: normalizeScheduleTimes(med.scheduleTimes).times,
      schedule: describeSchedule(med, locale),
      summary: summarize(doses),
    })),
    summary: summarize(results.flatMap((r) => r.doses)),
    doses: results.flatMap((r) => r.doses),
  });
}
