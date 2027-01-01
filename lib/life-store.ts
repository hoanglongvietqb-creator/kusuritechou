import "server-only";
import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { garbageDays, reminders, savedPlaces, savedTrips, skillPractices } from "@/lib/db/schema";
import { garbageLabel, MAX_GARBAGE, nextCollections, type Garbage } from "@/lib/garbage";
import { MAX_PLACES, type Place } from "@/lib/places";
import { tagLabel, type Prefecture } from "@/lib/profile";
import { MAX_REMINDERS, type Reminder } from "@/lib/reminders";
import { skillProgress, type SkillProgress } from "@/lib/skills";
import { todayDateStringTokyo } from "@/lib/timezone";
import { leaveAt, MAX_TRIPS, type Trip } from "@/lib/trips";
import { MESSAGES } from "@/lib/i18n/messages";
import { getWeather } from "@/lib/weather-service";

export async function listPlaces(userId: string): Promise<Place[]> {
  return db
    .select({
      id: savedPlaces.id,
      name: savedPlaces.name,
      area: savedPlaces.area,
      note: savedPlaces.note,
      rating: savedPlaces.rating,
    })
    .from(savedPlaces)
    .where(eq(savedPlaces.userId, userId))
    .orderBy(desc(savedPlaces.createdAt))
    .limit(MAX_PLACES);
}

export async function listTrips(userId: string): Promise<Trip[]> {
  return db
    .select({
      id: savedTrips.id,
      from: savedTrips.from,
      to: savedTrips.to,
      trainAt: savedTrips.trainAt,
      walkMinutes: savedTrips.walkMinutes,
      weekdays: savedTrips.weekdays,
      remind: savedTrips.remind,
    })
    .from(savedTrips)
    .where(eq(savedTrips.userId, userId))
    .orderBy(asc(savedTrips.trainAt))
    .limit(MAX_TRIPS);
}

export async function listGarbage(userId: string): Promise<Garbage[]> {
  return db
    .select({
      id: garbageDays.id,
      kind: garbageDays.kind,
      weekdays: garbageDays.weekdays,
      weeks: garbageDays.weeks,
      remind: garbageDays.remind,
    })
    .from(garbageDays)
    .where(eq(garbageDays.userId, userId))
    .orderBy(asc(garbageDays.createdAt))
    .limit(MAX_GARBAGE);
}

export async function listReminders(userId: string): Promise<Reminder[]> {
  return db
    .select({ id: reminders.id, title: reminders.title, dueOn: reminders.dueOn })
    .from(reminders)
    .where(eq(reminders.userId, userId))
    .orderBy(asc(reminders.dueOn), asc(reminders.createdAt))
    .limit(MAX_REMINDERS);
}

export async function getSkillProgress(userId: string): Promise<SkillProgress> {
  const rows = await db
    .select({ skill: skillPractices.skill, day: skillPractices.day })
    .from(skillPractices)
    .where(eq(skillPractices.userId, userId));
  return skillProgress(rows, todayDateStringTokyo());
}

/** Enough for the assistant to choose from without a very long prompt. */
const PLACES_FOR_ASSISTANT = 40;

export async function buildLifeSummary(
  userId: string,
  prefecture: Prefecture | null
): Promise<string> {
  const [places, progress, trips, weather, garbage, deadlines] = await Promise.all([
    listPlaces(userId),
    getSkillProgress(userId),
    listTrips(userId),
    getWeather(prefecture),
    listGarbage(userId),
    listReminders(userId),
  ]);
  const placeLines = places
    .slice(0, PLACES_FOR_ASSISTANT)
    .map((p) =>
      [
        `- ${p.name}`,
        p.area,
        p.rating ? `行った・星${p.rating}` : "行きたい",
        p.note,
      ]
        .filter(Boolean)
        .join(" / ")
    );
  const today = progress.doneToday.map((s) => tagLabel("skills", s, "ja")).join("、");
  const tripLines = trips.map(
    (t) =>
      `- ${t.trainAt} ${t.from}→${t.to} / 家を出る ${leaveAt(t)} / ${[...t.weekdays].map((d) => "日月火水木金土"[d]).join("")}`
  );
  const ja = MESSAGES.ja.weather;
  const sky = weather
    ? `${ja.sky[weather.sky]} ${weather.temp}° ${ja.range(weather.max, weather.min)} ${ja.rain(weather.rain)}`
    : "不明";
  const garbageLines = nextCollections(garbage, todayDateStringTokyo()).map(
    (d) => `- ${d.date}: ${d.items.map((g) => garbageLabel(g.kind, "ja")).join("、")}`
  );
  return `今日の天気: ${sky}\nいつもの電車（本人が入れた時刻）:\n${tripLines.join("\n") || "なし"}\nごみの収集（本人が入れた予定、今日から7日）:\n${garbageLines.join("\n") || "なし"}\n期限のあること:\n${deadlines.map((d) => `- ${d.dueOn}まで: ${d.title}`).join("\n") || "なし"}\nお店ノート:\n${placeLines.join("\n") || "なし"}\n学習: ${progress.streak}日連続 / 今日の練習: ${today || "まだ"}`;
}
