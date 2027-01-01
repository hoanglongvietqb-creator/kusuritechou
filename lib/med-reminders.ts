import "server-only";
import { and, eq, gte } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  medications,
  doseSnoozes,
  medLogs,
  notificationDeliveries,
  pushSubscriptions,
  users,
  type NotificationChannel,
  type NotificationType,
} from "@/lib/db/schema";
import { sendMedicationReminderEmail, isEmailConfigured } from "@/lib/email";
import { getOrCreateNotificationPreferences } from "@/lib/notification-prefs";
import {
  doseTag,
  dueReminder,
  getDoseOccurrences,
  getNowMinutesTokyo,
  isInQuietHours,
  overduePushBucket,
  snoozeBucket,
  startOfYesterdayTokyo,
} from "@/lib/med-slots";
import { sendPushToUser, isPushConfigured } from "@/lib/push";
import { formatTokyo } from "@/lib/timezone";
import { getLocale, getTr } from "@/lib/i18n/server";

export type ReminderToSend = {
  userId: string;
  email: string;
  medicationId: string;
  medName: string;
  slotDate: string;
  slotTime: string;
  type: Exclude<NotificationType, "low_stock">;
  /** Each channel sends once per bucket; push repeats more often than email. */
  bucketKey: Record<NotificationChannel, string>;
};

export async function alreadySent(
  userId: string,
  type: NotificationType,
  medicationId: string,
  slotTime: string,
  channel: NotificationChannel,
  bucketKey: string
): Promise<boolean> {
  const [row] = await db
    .select({ id: notificationDeliveries.id })
    .from(notificationDeliveries)
    .where(
      and(
        eq(notificationDeliveries.userId, userId),
        eq(notificationDeliveries.type, type),
        eq(notificationDeliveries.medicationId, medicationId),
        eq(notificationDeliveries.slotTime, slotTime),
        eq(notificationDeliveries.channel, channel),
        eq(notificationDeliveries.bucketKey, bucketKey)
      )
    )
    .limit(1);
  return !!row;
}

export async function recordSent(
  userId: string,
  type: NotificationType,
  medicationId: string,
  slotTime: string,
  channel: NotificationChannel,
  bucketKey: string
) {
  await db.insert(notificationDeliveries).values({
    userId,
    type,
    medicationId,
    slotTime,
    channel,
    bucketKey,
  });
}

export async function collectReminders(now = new Date()): Promise<ReminderToSend[]> {
  const nowMinutes = getNowMinutesTokyo(now);
  const hourBucket = formatTokyo(now, "yyyy-MM-dd'T'HH");

  const [allMeds, allUsers, allLogs, allSnoozes] = await Promise.all([
    db.select().from(medications),
    db
      .select({ id: users.id, email: users.email })
      .from(users)
      .where(eq(users.status, "active")),
    db
      .select()
      .from(medLogs)
      .where(gte(medLogs.takenAt, startOfYesterdayTokyo(now))),
    db
      .select()
      .from(doseSnoozes)
      .where(gte(doseSnoozes.until, startOfYesterdayTokyo(now))),
  ]);

  const userEmailMap = new Map(allUsers.map((u) => [u.id, u.email]));
  const logsByMed = new Map<string, typeof allLogs>();
  for (const log of allLogs) {
    const list = logsByMed.get(log.medicationId);
    if (list) list.push(log);
    else logsByMed.set(log.medicationId, [log]);
  }
  const reminders: ReminderToSend[] = [];

  for (const med of allMeds) {
    const email = userEmailMap.get(med.userId);
    if (!email) continue;

    const due = getDoseOccurrences(
      med,
      logsByMed.get(med.id) ?? [],
      now,
      allSnoozes
    )
      .map((dose) => ({ dose, type: dueReminder(dose, med.createdAt, now) }))
      .filter((d) => d.type !== null);
    if (due.length === 0) continue;

    const prefs = await getOrCreateNotificationPreferences(med.userId);
    if (isInQuietHours(nowMinutes, prefs.quietHoursStart, prefs.quietHoursEnd)) {
      continue;
    }

    for (const { dose, type } of due) {
      if (!type) continue;
      if (type === "pre_dose" && !prefs.preDoseEnabled) continue;
      // Repeats are off, but a snooze was asked for: honour it once.
      const onlyOnce = type === "overdue_hourly" && !prefs.overdueEnabled;
      if (onlyOnce && !dose.snoozedUntil) continue;
      reminders.push({
        userId: med.userId,
        email,
        medicationId: med.id,
        medName: med.name,
        slotDate: dose.date,
        slotTime: dose.time,
        type,
        bucketKey:
          type === "pre_dose"
            ? { email: dose.date, push: dose.date }
            : onlyOnce
              ? { email: snoozeBucket(dose), push: snoozeBucket(dose) }
            : {
                email: `${dose.date}:${hourBucket}`,
                push: overduePushBucket(dose, now),
              },
      });
    }
  }

  return reminders;
}

export async function processMedicationReminders(now = new Date()) {
  const reminders = await collectReminders(now);
  let emailSent = 0;
  let pushSent = 0;

  for (const r of reminders) {
    const prefs = await getOrCreateNotificationPreferences(r.userId);

    if (prefs.emailReminders && isEmailConfigured()) {
      const notYet = !(await alreadySent(
        r.userId,
        r.type,
        r.medicationId,
        r.slotTime,
        "email",
        r.bucketKey.email
      ));
      if (notYet) {
        try {
          await sendMedicationReminderEmail(r.email, await getLocale(r.userId), {
            medName: r.medName,
            slotTime: r.slotTime,
            type: r.type,
          });
          await recordSent(
            r.userId,
            r.type,
            r.medicationId,
            r.slotTime,
            "email",
            r.bucketKey.email
          );
          emailSent++;
        } catch (e) {
          console.error("med reminder email", e);
        }
      }
    }

    if (prefs.pushReminders && isPushConfigured()) {
      const [hasSub] = await db
        .select({ id: pushSubscriptions.id })
        .from(pushSubscriptions)
        .where(eq(pushSubscriptions.userId, r.userId))
        .limit(1);

      if (hasSub) {
        const notYet = !(await alreadySent(
          r.userId,
          r.type,
          r.medicationId,
          r.slotTime,
          "push",
          r.bucketKey.push
        ));
        if (notYet) {
          const { tr } = await getTr(r.userId);
          const title =
            r.type === "pre_dose"
              ? tr("もうすぐお薬の時間です")
              : tr("お薬は飲みましたか？");
          const body =
            r.type === "pre_dose"
              ? tr("{0} — {1}の5分前です", r.medName, r.slotTime)
              : tr("{0}（{1}）飲んだら「服用済み」にしてください", r.medName, r.slotTime);

          const result = await sendPushToUser(r.userId, {
            title,
            body,
            url: "/medications",
            tag: doseTag(r.medicationId, r.slotDate, r.slotTime),
            labels: {
              taken: tr("服用済み"),
              snooze: tr("10分後に再通知"),
            },
            dose: {
              medicationId: r.medicationId,
              slotDate: r.slotDate,
              slotTime: r.slotTime,
            },
          });

          if (result.sent > 0) {
            await recordSent(
              r.userId,
              r.type,
              r.medicationId,
              r.slotTime,
              "push",
              r.bucketKey.push
            );
            pushSent += result.sent;
          }
        }
      }
    }
  }

  return { processed: reminders.length, emailSent, pushSent };
}
