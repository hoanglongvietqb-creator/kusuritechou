import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { requireUser } from "@/lib/api-auth";
import { db } from "@/lib/db";
import { garbageDays } from "@/lib/db/schema";
import { listGarbage } from "@/lib/life-store";

type Context = { params: Promise<{ id: string }> };

const mine = (id: string, userId: string) =>
  and(eq(garbageDays.id, id), eq(garbageDays.userId, userId));

export async function PATCH(req: Request, { params }: Context) {
  const authResult = await requireUser();
  if ("error" in authResult) return authResult.error;

  const id = z.uuid().safeParse((await params).id);
  const parsed = z
    .object({ remind: z.boolean() })
    .safeParse(await req.json().catch(() => null));
  if (!id.success || !parsed.success) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }
  const updated = await db
    .update(garbageDays)
    .set(parsed.data)
    .where(mine(id.data, authResult.userId))
    .returning({ id: garbageDays.id });
  if (updated.length === 0) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  return NextResponse.json(await listGarbage(authResult.userId));
}

export async function DELETE(_req: Request, { params }: Context) {
  const authResult = await requireUser();
  if ("error" in authResult) return authResult.error;

  const id = z.uuid().safeParse((await params).id);
  if (!id.success) return NextResponse.json({ error: "invalid" }, { status: 400 });
  await db.delete(garbageDays).where(mine(id.data, authResult.userId));
  return NextResponse.json(await listGarbage(authResult.userId));
}
