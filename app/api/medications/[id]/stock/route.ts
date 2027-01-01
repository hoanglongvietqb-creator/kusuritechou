import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { requireUser } from "@/lib/api-auth";
import { db } from "@/lib/db";
import { medications } from "@/lib/db/schema";

const schema = z.object({
  /** What is there now; null stops counting. */
  stock: z.number().min(0).max(9999).nullable(),
  unitsPerDose: z.number().min(0.1).max(100),
});

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authResult = await requireUser();
  if ("error" in authResult) return authResult.error;

  const { id } = await params;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "数を正しく入力してください" }, { status: 400 });
  }

  const [updated] = await db
    .update(medications)
    .set({
      stockCount: parsed.data.stock,
      unitsPerDose: parsed.data.unitsPerDose,
      stockCountedAt: new Date(),
    })
    .where(
      and(eq(medications.id, id), eq(medications.userId, authResult.userId))
    )
    .returning({ id: medications.id });

  if (!updated) {
    return NextResponse.json({ error: "見つかりません" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
