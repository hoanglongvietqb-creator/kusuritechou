import { NextResponse } from "next/server";
import { and, eq, gte } from "drizzle-orm";
import { z } from "zod";
import { requireUser } from "@/lib/api-auth";
import { db } from "@/lib/db";
import { medications, medLogs } from "@/lib/db/schema";
import {
  getDoseOccurrences,
  getVisibleDoses,
  startOfYesterdayTokyo,
} from "@/lib/med-slots";

const DUPLICATE_WINDOW_MS = 30 * 60 * 1000;

const logSchema = z.object({
  slotDate: z.string(),
  slotTime: z.string(),
  /** Log even though another dose was recorded in the last 30 minutes. */
  force: z.boolean().optional(),
});

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authResult = await requireUser();
  if ("error" in authResult) return authResult.error;

  const { id: medicationId } = await params;
  const parsed = logSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "stale", message: "画面を更新してからもう一度記録してください。" },
      { status: 400 }
    );
  }
  const { slotDate, slotTime, force } = parsed.data;

  const [med] = await db
    .select()
    .from(medications)
    .where(
      and(
        eq(medications.id, medicationId),
        eq(medications.userId, authResult.userId)
      )
    )
    .limit(1);

  if (!med) {
    return NextResponse.json({ error: "薬が見つかりません" }, { status: 404 });
  }

  const now = new Date();
  const logs = await db
    .select()
    .from(medLogs)
    .where(
      and(
        eq(medLogs.medicationId, medicationId),
        eq(medLogs.userId, authResult.userId),
        gte(medLogs.takenAt, startOfYesterdayTokyo(now))
      )
    );

  const dose = getVisibleDoses(
    getDoseOccurrences(med, logs, now),
    med.createdAt,
    now
  ).find((d) => d.date === slotDate && d.time === slotTime);

  if (!dose) {
    return NextResponse.json(
      {
        error: "stale",
        message: "服用予定が変わりました。最新の予定を確認してください。",
      },
      { status: 409 }
    );
  }

  const alreadyTaken = () =>
    NextResponse.json(
      { error: "already_taken", message: "この時間の服用は記録済みです。" },
      { status: 409 }
    );
  if (dose.takenAt) return alreadyTaken();

  const recent = logs.find(
    (l) => now.getTime() - l.takenAt.getTime() < DUPLICATE_WINDOW_MS
  );
  if (recent && !force) {
    return NextResponse.json(
      {
        error: "duplicate",
        message:
          "30分以内に既に記録されています。重複服用に注意してください。",
        lastTakenAt: recent.takenAt,
      },
      { status: 409 }
    );
  }

  const [log] = await db
    .insert(medLogs)
    .values({
      userId: authResult.userId,
      medicationId,
      takenAt: now,
      slotDate,
      slotTime,
    })
    .onConflictDoNothing()
    .returning();

  if (!log) return alreadyTaken();
  return NextResponse.json(log, { status: 201 });
}

/** Undo a check-in: DELETE ?logId=... */
export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authResult = await requireUser();
  if ("error" in authResult) return authResult.error;

  const { id: medicationId } = await params;
  const logId = z.uuid().safeParse(new URL(req.url).searchParams.get("logId"));
  if (!logId.success) {
    return NextResponse.json({ error: "入力が無効です" }, { status: 400 });
  }

  await db
    .delete(medLogs)
    .where(
      and(
        eq(medLogs.id, logId.data),
        eq(medLogs.medicationId, medicationId),
        eq(medLogs.userId, authResult.userId)
      )
    );

  return NextResponse.json({ ok: true });
}
