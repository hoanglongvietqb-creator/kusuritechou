import { NextResponse } from "next/server";
import { and, eq, gte, lt } from "drizzle-orm";
import { requireUser } from "@/lib/api-auth";
import { db } from "@/lib/db";
import {
  medications,
  medLogs,
  hydrationLogs,
  hydrationSettings,
  mealLogs,
} from "@/lib/db/schema";
import {
  DAY_PERIOD_LABELS,
  formatTokyo,
  getPeriodFromTimeString,
  todayDateStringTokyo,
  type DayPeriod,
} from "@/lib/timezone";
import { FOOD_TIMING_LABEL } from "@/lib/constants";
import { getDoseOccurrences, startOfYesterdayTokyo } from "@/lib/med-slots";
import { getTr } from "@/lib/i18n/server";

function getTodayBounds() {
  const dateStr = todayDateStringTokyo();
  const start = new Date(`${dateStr}T00:00:00+09:00`);
  const end = new Date(`${dateStr}T23:59:59.999+09:00`);
  return { start, end, dateStr };
}

export async function GET() {
  const authResult = await requireUser();
  if ("error" in authResult) return authResult.error;

  const now = new Date();
  const { start, end, dateStr } = getTodayBounds();

  const [{ tr }, meds, logs, waterLogs, meals, settings] = await Promise.all([
    getTr(authResult.userId),
    db.select().from(medications).where(eq(medications.userId, authResult.userId)),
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
      .from(hydrationLogs)
      .where(
        and(
          eq(hydrationLogs.userId, authResult.userId),
          gte(hydrationLogs.loggedAt, start),
          lt(hydrationLogs.loggedAt, end)
        )
      ),
    db
      .select()
      .from(mealLogs)
      .where(
        and(
          eq(mealLogs.userId, authResult.userId),
          gte(mealLogs.loggedAt, start),
          lt(mealLogs.loggedAt, end)
        )
      ),
    db
      .select()
      .from(hydrationSettings)
      .where(eq(hydrationSettings.userId, authResult.userId))
      .limit(1),
  ]);

  const goalMl = settings[0]?.dailyGoalMl ?? 2000;
  const totalWater = waterLogs.reduce((s, l) => s + l.amountMl, 0);
  const totalCalories = meals.reduce((s, m) => s + m.calories, 0);

  type ScheduleItem = {
    type: "medication" | "meal" | "hydration";
    time: string;
    period: DayPeriod;
    title: string;
    subtitle?: string;
    status: "done" | "skipped" | "pending" | "overdue";
    id?: string;
    medicationId?: string;
  };

  const overdueBefore = new Date(now.getTime() - 30 * 60 * 1000);

  const items: ScheduleItem[] = [];

  for (const med of meds) {
    for (const dose of getDoseOccurrences(med, logs, now)) {
      if (dose.date !== dateStr) continue;
      const { time } = dose;
      const status: ScheduleItem["status"] = dose.status === "taken"
        ? "done"
        : dose.status === "skipped"
        ? "skipped"
        : dose.at < overdueBefore && dose.at >= med.createdAt
          ? "overdue"
          : "pending";

      items.push({
        type: "medication",
        time,
        period: getPeriodFromTimeString(time),
        title: med.name,
        subtitle: `${med.dosage} · ${tr(FOOD_TIMING_LABEL[med.foodTiming])}`,
        status,
        medicationId: med.id,
      });
    }
  }

  for (const meal of meals) {
    items.push({
      type: "meal",
      time: formatTokyo(meal.loggedAt, "HH:mm"),
      period: getPeriodFromTimeString(formatTokyo(meal.loggedAt, "HH:mm")),
      title: meal.name,
      subtitle: `${meal.calories} kcal`,
      status: "done",
      id: meal.id,
    });
  }

  items.sort((a, b) => a.time.localeCompare(b.time));

  const byPeriod = (["morning", "afternoon", "evening", "night"] as DayPeriod[]).map(
    (period) => ({
      period,
      label: DAY_PERIOD_LABELS[period],
      items: items.filter((i) => i.period === period),
    })
  );

  return NextResponse.json({
    date: dateStr,
    summary: { totalWater, goalMl, totalCalories, medCount: meds.filter((m) => !m.endDate || m.endDate >= dateStr).length },
    timeline: byPeriod,
    recentWater: waterLogs.slice(-3).reverse(),
  });
}
