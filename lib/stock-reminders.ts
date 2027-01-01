import "server-only";
import { and, eq, gt, inArray, gte, isNotNull, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { medications, medLogs, pushSubscriptions, users } from "@/lib/db/schema";
import { isEmailConfigured, sendLowStockEmail } from "@/lib/email";
import { addDays } from "@/lib/med-schedule";
import { alreadySent, recordSent } from "@/lib/med-reminders";
import {
  getDoseOccurrences,
  getNowMinutesTokyo,
  isInQuietHours,
  normalizeScheduleTimes,
  startOfYesterdayTokyo,
  type DoseOccurrence,
} from "@/lib/med-slots";
import {
  isLowStock,
  remainingStock,
  runOutDate,
  runOutMessage,
} from "@/lib/med-stock";
import { getOrCreateNotificationPreferences } from "@/lib/notification-prefs";
import { isPushConfigured, sendPushToUser } from "@/lib/push";
import { formatTokyo } from "@/lib/timezone";
import { getLocale, getTr } from "@/lib/i18n/server";

type Med = typeof medications.$inferSelect;

/** Doses taken since each medication's stock was last counted. */
export async function takenSinceCount(
  userId?: string
): Promise<Map<string, number>> {
  const rows = await db
    .select({ id: medications.id, taken: sql<number>`count(*)::int` })
    .from(medLogs)
    .innerJoin(medications, eq(medLogs.medicationId, medications.id))
    .where(
      and(
        isNotNull(medications.stockCount),
        eq(medLogs.status, "taken"),
        gt(medLogs.takenAt, medications.stockCountedAt),
        userId ? eq(medications.userId, userId) : undefined
      )
    )
    .groupBy(medications.id);
  return new Map(rows.map((r) => [r.id, r.taken]));
}

export function getStockStatus(
  med: Med,
  taken: number,
  occurrences: DoseOccurrence[],
  today: string
) {
  const remaining = remainingStock(med, taken);
  if (remaining === null) return null;
  const runOut = runOutDate(
    med,
    remaining,
    normalizeScheduleTimes(med.scheduleTimes).times.length,
    occurrences.filter((d) => d.date === today && d.status === "open").length,
    today
  );
  return { remaining, runOut, low: isLowStock(runOut, today) };
}

/** Daytime only; told once a week ahead and once more right before. */
export async function processStockReminders(now = new Date()) {
  const nowMinutes = getNowMinutesTokyo(now);
  if (nowMinutes < 9 * 60 || nowMinutes >= 20 * 60) return { stockSent: 0 };

  const rows = await db
    .select({ med: medications, email: users.email })
    .from(medications)
    .innerJoin(users, eq(medications.userId, users.id))
    .where(
      and(isNotNull(medications.stockCount), eq(users.status, "active"))
    );
  if (rows.length === 0) return { stockSent: 0 };

  const [taken, logs] = await Promise.all([
    takenSinceCount(),
    db
      .select()
      .from(medLogs)
      .where(
        and(
          inArray(
            medLogs.medicationId,
            rows.map((r) => r.med.id)
          ),
          gte(medLogs.takenAt, startOfYesterdayTokyo(now))
        )
      ),
  ]);

  const today = formatTokyo(now, "yyyy-MM-dd");
  let stockSent = 0;
  for (const { med, email } of rows) {
    const status = getStockStatus(
      med,
      taken.get(med.id) ?? 0,
      getDoseOccurrences(med, logs, now),
      today
    );
    if (!status?.low || !status.runOut) continue;

    const prefs = await getOrCreateNotificationPreferences(med.userId);
    if (isInQuietHours(nowMinutes, prefs.quietHoursStart, prefs.quietHoursEnd)) {
      continue;
    }

    const stage = status.runOut <= addDays(today, 2) ? "soon" : "week";
    // A new count starts over, so the next refill is announced again.
    const bucket = `${med.stockCountedAt?.getTime()}:${stage}`;
    const send = async (
      channel: "email" | "push",
      deliver: () => Promise<boolean>
    ) => {
      const key = [med.userId, "low_stock", med.id, "", channel, bucket] as const;
      if (await alreadySent(...key)) return;
      try {
        if (!(await deliver())) return;
        await recordSent(...key);
        stockSent++;
      } catch (e) {
        console.error("low stock reminder", e);
      }
    };

    if (prefs.emailReminders && isEmailConfigured()) {
      await send("email", async () => {
        const locale = await getLocale(med.userId);
        await sendLowStockEmail(email, locale, {
          medName: med.name,
          message: runOutMessage(status.runOut!, today, locale),
        });
        return true;
      });
    }
    if (prefs.pushReminders && isPushConfigured()) {
      const [sub] = await db
        .select({ id: pushSubscriptions.id })
        .from(pushSubscriptions)
        .where(eq(pushSubscriptions.userId, med.userId))
        .limit(1);
      if (sub) {
        await send("push", async () => {
          const { tr, locale } = await getTr(med.userId);
          const text = runOutMessage(status.runOut!, today, locale);
          const { sent } = await sendPushToUser(med.userId, {
            title: tr("お薬が残り少なくなっています"),
            body: `${med.name} — ${text}`,
            url: "/medications",
            tag: `stock:${med.id}`,
          });
          return sent > 0;
        });
      }
    }
  }
  return { stockSent };
}
