import { NextResponse } from "next/server";
import { requireUser } from "@/lib/api-auth";
import { db } from "@/lib/db";
import { reminders } from "@/lib/db/schema";
import { listReminders } from "@/lib/life-store";
import { MAX_REMINDERS, reminderSchema, reminderStage } from "@/lib/reminders";
import { todayDateStringTokyo } from "@/lib/timezone";

export async function GET() {
  const authResult = await requireUser();
  if ("error" in authResult) return authResult.error;
  return NextResponse.json(await listReminders(authResult.userId));
}

export async function POST(req: Request) {
  const authResult = await requireUser();
  if ("error" in authResult) return authResult.error;

  const today = todayDateStringTokyo();
  const parsed = reminderSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success || parsed.data.dueOn < today) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }
  if ((await listReminders(authResult.userId)).length >= MAX_REMINDERS) {
    return NextResponse.json({ error: "full" }, { status: 409 });
  }
  await db.insert(reminders).values({
    userId: authResult.userId,
    ...parsed.data,
    // A reminding day that has already come needs no push right after saving.
    remindedFor: reminderStage(parsed.data.dueOn, today),
  });
  return NextResponse.json(await listReminders(authResult.userId), { status: 201 });
}
