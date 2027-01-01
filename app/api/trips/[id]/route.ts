import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { requireUser } from "@/lib/api-auth";
import { db } from "@/lib/db";
import { savedTrips } from "@/lib/db/schema";
import { listTrips } from "@/lib/life-store";

type Context = { params: Promise<{ id: string }> };

const mine = (id: string, userId: string) =>
  and(eq(savedTrips.id, id), eq(savedTrips.userId, userId));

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
    .update(savedTrips)
    .set(parsed.data)
    .where(mine(id.data, authResult.userId))
    .returning({ id: savedTrips.id });
  if (updated.length === 0) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  return NextResponse.json(await listTrips(authResult.userId));
}

export async function DELETE(_req: Request, { params }: Context) {
  const authResult = await requireUser();
  if ("error" in authResult) return authResult.error;

  const id = z.uuid().safeParse((await params).id);
  if (!id.success) return NextResponse.json({ error: "invalid" }, { status: 400 });
  await db.delete(savedTrips).where(mine(id.data, authResult.userId));
  return NextResponse.json(await listTrips(authResult.userId));
}
