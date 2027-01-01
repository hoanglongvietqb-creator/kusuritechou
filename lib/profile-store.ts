import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { userProfiles } from "@/lib/db/schema";
import { EMPTY_PROFILE, type Profile, type ProfilePatch } from "@/lib/profile";

/** Null until the person has saved something. */
export async function findProfile(userId: string): Promise<Profile | null> {
  const [row] = await db
    .select()
    .from(userProfiles)
    .where(eq(userProfiles.userId, userId))
    .limit(1);
  if (!row) return null;
  return {
    locale: row.locale,
    prefecture: row.prefecture,
    city: row.city,
    homeStation: row.homeStation,
    workStation: row.workStation,
    leaveHomeAt: row.leaveHomeAt,
    likes: row.likes,
    avoids: row.avoids,
    skills: row.skills,
    modules: row.modules,
    notes: row.notes,
    onboarded: !!row.onboardedAt,
  };
}

export async function getProfile(userId: string): Promise<Profile> {
  return (await findProfile(userId)) ?? EMPTY_PROFILE;
}

export async function saveProfile(
  userId: string,
  patch: ProfilePatch & { onboardedAt?: Date }
) {
  const values = { ...patch, updatedAt: new Date() };
  await db
    .insert(userProfiles)
    .values({ userId, ...values })
    .onConflictDoUpdate({ target: userProfiles.userId, set: values });
}
