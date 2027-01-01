import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { requireUser } from "@/lib/api-auth";
import { db } from "@/lib/db";
import { skillPractices } from "@/lib/db/schema";
import { getSkillProgress } from "@/lib/life-store";
import { getProfile } from "@/lib/profile-store";
import { todayDateStringTokyo } from "@/lib/timezone";

const schema = z.object({ skill: z.string().min(1).max(40), done: z.boolean() });

export async function GET() {
  const authResult = await requireUser();
  if ("error" in authResult) return authResult.error;
  return NextResponse.json(await getSkillProgress(authResult.userId));
}

/** Marks one skill as practised today, or takes that back. */
export async function PUT(req: Request) {
  const authResult = await requireUser();
  if ("error" in authResult) return authResult.error;
  const { userId } = authResult;

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (
    !parsed.success ||
    !(await getProfile(userId)).skills.includes(parsed.data.skill)
  ) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }
  const { skill, done } = parsed.data;
  const day = todayDateStringTokyo();
  if (done) {
    await db.insert(skillPractices).values({ userId, skill, day }).onConflictDoNothing();
  } else {
    await db
      .delete(skillPractices)
      .where(
        and(
          eq(skillPractices.userId, userId),
          eq(skillPractices.skill, skill),
          eq(skillPractices.day, day)
        )
      );
  }
  return NextResponse.json(await getSkillProgress(userId));
}
