import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { requireUser } from "@/lib/api-auth";
import { db } from "@/lib/db";
import { medications } from "@/lib/db/schema";
import { medErrorMessage, medSchema } from "@/lib/med-schema";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authResult = await requireUser();
  if ("error" in authResult) return authResult.error;

  const { id } = await params;
  const body = await req.json();
  const parsed = medSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: medErrorMessage(parsed.error) },
      { status: 400 }
    );
  }

  const mine = and(
    eq(medications.id, id),
    eq(medications.userId, authResult.userId)
  );
  const updated = await db.transaction(async (tx) => {
    const [old] = await tx.select().from(medications).where(mine).for("update");
    if (!old) return null;

    const next = { ...old, ...parsed.data };
    const scheduleOf = (m: typeof old) => ({
      scheduleTimes: m.scheduleTimes,
      startDate: m.startDate,
      endDate: m.endDate,
      weekdays: m.weekdays,
      intervalDays: m.intervalDays,
    });
    const changed =
      JSON.stringify(scheduleOf(old)) !== JSON.stringify(scheduleOf(next));
    const [row] = await tx
      .update(medications)
      .set({
        ...parsed.data,
        ...(changed && {
          pastSchedules: [
            ...old.pastSchedules,
            { ...scheduleOf(old), until: new Date().toISOString() },
          ],
        }),
      })
      .where(mine)
      .returning();
    return row;
  });

  if (!updated) {
    return NextResponse.json({ error: "見つかりません" }, { status: 404 });
  }

  return NextResponse.json(updated);
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authResult = await requireUser();
  if ("error" in authResult) return authResult.error;

  const { id } = await params;
  await db
    .delete(medications)
    .where(
      and(eq(medications.id, id), eq(medications.userId, authResult.userId))
    );

  return NextResponse.json({ ok: true });
}
