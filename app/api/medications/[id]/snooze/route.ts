import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/api-auth";
import { db } from "@/lib/db";
import { doseSnoozes } from "@/lib/db/schema";
import { findVisibleDose } from "@/lib/med-doses";

const schema = z.object({
  slotDate: z.string(),
  slotTime: z.string(),
  minutes: z.union([z.literal(10), z.literal(30), z.literal(60)]),
});

/** Silences one dose and reminds again after the chosen time. */
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authResult = await requireUser();
  if ("error" in authResult) return authResult.error;

  const { id: medicationId } = await params;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "入力が無効です" }, { status: 400 });
  }
  const { slotDate, slotTime, minutes } = parsed.data;

  const now = new Date();
  const { dose } = await findVisibleDose(
    authResult.userId,
    medicationId,
    { slotDate, slotTime },
    now
  );
  if (!dose) {
    return NextResponse.json(
      { error: "服用予定が変わりました。最新の予定を確認してください。" },
      { status: 409 }
    );
  }
  if (dose.status !== "open") {
    return NextResponse.json(
      { error: "この時間の服用は記録済みです。" },
      { status: 409 }
    );
  }

  const until = new Date(now.getTime() + minutes * 60 * 1000);
  // Otherwise "later" would come before the dose itself.
  if (until < dose.at) {
    return NextResponse.json(
      { error: "まだ服用時間ではありません。" },
      { status: 400 }
    );
  }

  await db
    .insert(doseSnoozes)
    .values({
      userId: authResult.userId,
      medicationId,
      slotDate,
      slotTime,
      until,
    })
    .onConflictDoUpdate({
      target: [
        doseSnoozes.medicationId,
        doseSnoozes.slotDate,
        doseSnoozes.slotTime,
      ],
      set: { until },
    });

  return NextResponse.json({ until });
}
