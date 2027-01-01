import "server-only";
import { and, eq, inArray, isNull, ne, or } from "drizzle-orm";
import { db } from "@/lib/db";
import { garbageDays, userProfiles, users } from "@/lib/db/schema";
import { addDays, GARBAGE_REMIND_FROM_HOUR, garbageLabel, isCollected } from "@/lib/garbage";
import { MESSAGES } from "@/lib/i18n/messages";
import { getNowMinutesTokyo, isInQuietHours } from "@/lib/med-slots";
import { getOrCreateNotificationPreferences } from "@/lib/notification-prefs";
import { isPushConfigured, sendPushToUser } from "@/lib/push";
import { formatTokyo } from "@/lib/timezone";

/** One push per person in the evening, for everything collected tomorrow. */
export async function processGarbageReminders(now = new Date()) {
  const nowMinutes = getNowMinutesTokyo(now);
  if (!isPushConfigured() || nowMinutes < GARBAGE_REMIND_FROM_HOUR * 60) {
    return { garbageSent: 0 };
  }
  const tomorrow = addDays(formatTokyo(now, "yyyy-MM-dd"), 1);
  const notYet = or(isNull(garbageDays.remindedFor), ne(garbageDays.remindedFor, tomorrow));

  const rows = await db
    .select({ garbage: garbageDays, locale: userProfiles.locale })
    .from(garbageDays)
    .innerJoin(users, eq(garbageDays.userId, users.id))
    .leftJoin(userProfiles, eq(garbageDays.userId, userProfiles.userId))
    .where(and(eq(garbageDays.remind, true), eq(users.status, "active"), notYet))
    .orderBy(garbageDays.createdAt);

  const byUser = new Map<string, typeof rows>();
  for (const row of rows) {
    if (!isCollected(row.garbage, tomorrow)) continue;
    byUser.set(row.garbage.userId, [...(byUser.get(row.garbage.userId) ?? []), row]);
  }

  let garbageSent = 0;
  for (const [userId, due] of byUser) {
    try {
      const prefs = await getOrCreateNotificationPreferences(userId);
      if (
        !prefs.pushReminders ||
        isInQuietHours(nowMinutes, prefs.quietHoursStart, prefs.quietHoursEnd)
      ) {
        continue;
      }
      // Claimed first, so that two overlapping runs cannot both send it.
      const claimed = await db
        .update(garbageDays)
        .set({ remindedFor: tomorrow })
        .where(and(inArray(garbageDays.id, due.map((r) => r.garbage.id)), notYet))
        .returning({ id: garbageDays.id });
      const mine = due.filter((r) => claimed.some((c) => c.id === r.garbage.id));
      if (mine.length === 0) continue;

      const locale = mine[0].locale ?? "ja";
      const t = MESSAGES[locale].garbage;
      const release = () =>
        // Not delivered: let the next run try again.
        db
          .update(garbageDays)
          .set({ remindedFor: null })
          .where(inArray(garbageDays.id, mine.map((r) => r.garbage.id)));
      try {
        const { sent } = await sendPushToUser(userId, {
          title: t.pushTitle,
          body: mine.map((r) => garbageLabel(r.garbage.kind, locale)).join(", "),
          url: "/life/area",
          tag: "garbage",
        });
        if (sent > 0) garbageSent++;
        else await release();
      } catch (e) {
        await release();
        throw e;
      }
    } catch (e) {
      console.error("garbage reminder", e);
    }
  }
  return { garbageSent };
}
