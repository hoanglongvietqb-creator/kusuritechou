import "server-only";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { savedPlaces, skillPractices } from "@/lib/db/schema";
import { MAX_PLACES, type Place } from "@/lib/places";
import { tagLabel } from "@/lib/profile";
import { skillProgress, type SkillProgress } from "@/lib/skills";
import { todayDateStringTokyo } from "@/lib/timezone";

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

export async function getSkillProgress(userId: string): Promise<SkillProgress> {
  const rows = await db
    .select({ skill: skillPractices.skill, day: skillPractices.day })
    .from(skillPractices)
    .where(eq(skillPractices.userId, userId));
  return skillProgress(rows, todayDateStringTokyo());
}

/** Enough for the assistant to choose from without a very long prompt. */
const PLACES_FOR_ASSISTANT = 40;

export async function buildLifeSummary(userId: string): Promise<string> {
  const [places, progress] = await Promise.all([
    listPlaces(userId),
    getSkillProgress(userId),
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
  return `お店ノート:\n${placeLines.join("\n") || "なし"}\n学習: ${progress.streak}日連続 / 今日の練習: ${today || "まだ"}`;
}
