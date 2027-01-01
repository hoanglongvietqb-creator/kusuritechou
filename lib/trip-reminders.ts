import "server-only";
import { and, eq, isNull, ne, or } from "drizzle-orm";
import { db } from "@/lib/db";
import { savedTrips, userProfiles, users } from "@/lib/db/schema";
import { MESSAGES } from "@/lib/i18n/messages";
import { getNowMinutesTokyo, isInQuietHours } from "@/lib/med-slots";
import { getOrCreateNotificationPreferences } from "@/lib/notification-prefs";
import { isPushConfigured, sendPushToUser } from "@/lib/push";
import { formatTokyo } from "@/lib/timezone";
import { nextLeave, REMIND_BEFORE_MINUTES } from "@/lib/trips";
import { UMBRELLA_PERCENT } from "@/lib/weather";
import { getWeather } from "@/lib/weather-service";

/** One push shortly before it is time to leave for a saved train. */
export async function processTripReminders(now = new Date()) {
  if (!isPushConfigured()) return { tripsSent: 0 };

  const rows = await db
    .select({
      trip: savedTrips,
      locale: userProfiles.locale,
      prefecture: userProfiles.prefecture,
    })
    .from(savedTrips)
    .innerJoin(users, eq(savedTrips.userId, users.id))
    .leftJoin(userProfiles, eq(savedTrips.userId, userProfiles.userId))
    .where(and(eq(savedTrips.remind, true), eq(users.status, "active")));

  const today = formatTokyo(now, "yyyy-MM-dd");
  const time = formatTokyo(now, "HH:mm");
  let tripsSent = 0;

  for (const { trip, locale, prefecture } of rows) {
    try {
      const leave = nextLeave(trip, today, time);
      if (leave.minutes > REMIND_BEFORE_MINUTES || trip.remindedFor === leave.date) {
        continue;
      }
      const prefs = await getOrCreateNotificationPreferences(trip.userId);
      if (
        !prefs.pushReminders ||
        isInQuietHours(getNowMinutesTokyo(now), prefs.quietHoursStart, prefs.quietHoursEnd)
      ) {
        continue;
      }

      // Claimed first, so that two overlapping runs cannot both send it.
      const claimed = await db
        .update(savedTrips)
        .set({ remindedFor: leave.date })
        .where(
          and(
            eq(savedTrips.id, trip.id),
            or(isNull(savedTrips.remindedFor), ne(savedTrips.remindedFor, leave.date))
          )
        )
        .returning({ id: savedTrips.id });
      if (claimed.length === 0) continue;

      const t = MESSAGES[locale ?? "ja"];
      const weather = await getWeather(prefecture, now);
      const umbrella = weather && weather.rain >= UMBRELLA_PERCENT;
      const { sent } = await sendPushToUser(trip.userId, {
        title: t.transit.pushTitle(leave.time),
        body: [
          t.transit.pushBody(trip.trainAt, trip.from, trip.to),
          umbrella && t.weather.umbrella(weather.rain),
        ]
          .filter(Boolean)
          .join(" "),
        url: "/life/transit",
        tag: `trip:${trip.id}`,
      });
      if (sent > 0) {
        tripsSent++;
      } else {
        // Not delivered: let the next run try again.
        await db
          .update(savedTrips)
          .set({ remindedFor: trip.remindedFor })
          .where(eq(savedTrips.id, trip.id));
      }
    } catch (e) {
      console.error("trip reminder", e);
    }
  }
  return { tripsSent };
}
