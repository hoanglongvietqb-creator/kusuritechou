import "server-only";
import { and, eq, gte, isNull, ne, or } from "drizzle-orm";
import { db } from "@/lib/db";
import { reminders, userProfiles, users } from "@/lib/db/schema";
import { MESSAGES } from "@/lib/i18n/messages";
import { getNowMinutesTokyo, isInQuietHours } from "@/lib/med-slots";
import { getOrCreateNotificationPreferences } from "@/lib/notification-prefs";
import { isPushConfigured, sendPushToUser } from "@/lib/push";
import { daysLeft, REMIND_FROM_HOUR, reminderStage } from "@/lib/reminders";
import { formatTokyo } from "@/lib/timezone";

/** Pushes in the morning, 3 days and 1 day before a deadline and on the day. */
export async function processDeadlineReminders(now = new Date()) {
  const nowMinutes = getNowMinutesTokyo(now);
  if (!isPushConfigured() || nowMinutes < REMIND_FROM_HOUR * 60) return { deadlinesSent: 0 };
  const today = formatTokyo(now, "yyyy-MM-dd");

  const rows = await db
    .select({ reminder: reminders, locale: userProfiles.locale })
    .from(reminders)
    .innerJoin(users, eq(reminders.userId, users.id))
    .leftJoin(userProfiles, eq(reminders.userId, userProfiles.userId))
    .where(and(eq(users.status, "active"), gte(reminders.dueOn, today)));

  let deadlinesSent = 0;
  for (const { reminder, locale } of rows) {
    try {
      const stage = reminderStage(reminder.dueOn, today);
      if (!stage || reminder.remindedFor === stage) continue;
      const prefs = await getOrCreateNotificationPreferences(reminder.userId);
      if (
        !prefs.pushReminders ||
        isInQuietHours(nowMinutes, prefs.quietHoursStart, prefs.quietHoursEnd)
      ) {
        continue;
      }
      // Claimed first, so that two overlapping runs cannot both send it.
      const claimed = await db
        .update(reminders)
        .set({ remindedFor: stage })
        .where(
          and(
            eq(reminders.id, reminder.id),
            or(isNull(reminders.remindedFor), ne(reminders.remindedFor, stage))
          )
        )
        .returning({ id: reminders.id });
      if (claimed.length === 0) continue;

      const release = () =>
        // Not delivered: let the next run try again.
        db
          .update(reminders)
          .set({ remindedFor: reminder.remindedFor })
          .where(eq(reminders.id, reminder.id));
      try {
        const { sent } = await sendPushToUser(reminder.userId, {
          title: MESSAGES[locale ?? "ja"].reminders.left(daysLeft(reminder.dueOn, today)),
          body: reminder.title,
          url: "/",
          tag: `deadline:${reminder.id}`,
        });
        if (sent > 0) deadlinesSent++;
        else await release();
      } catch (e) {
        await release();
        throw e;
      }
    } catch (e) {
      console.error("deadline reminder", e);
    }
  }
  return { deadlinesSent };
}
