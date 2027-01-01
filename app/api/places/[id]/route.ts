import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { requireUser } from "@/lib/api-auth";
import { db } from "@/lib/db";
import { savedPlaces } from "@/lib/db/schema";
import { listPlaces } from "@/lib/life-store";
import { placeSchema } from "@/lib/places";

type Context = { params: Promise<{ id: string }> };

const mine = (id: string, userId: string) =>
  and(eq(savedPlaces.id, id), eq(savedPlaces.userId, userId));

export async function PATCH(req: Request, { params }: Context) {
  const authResult = await requireUser();
  if ("error" in authResult) return authResult.error;

  const id = z.uuid().safeParse((await params).id);
  const parsed = placeSchema.partial().safeParse(await req.json().catch(() => null));
  if (!id.success || !parsed.success || Object.keys(parsed.data).length === 0) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }
  const updated = await db
    .update(savedPlaces)
    .set(parsed.data)
    .where(mine(id.data, authResult.userId))
    .returning({ id: savedPlaces.id });
  if (updated.length === 0) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  return NextResponse.json(await listPlaces(authResult.userId));
}

export async function DELETE(_req: Request, { params }: Context) {
  const authResult = await requireUser();
  if ("error" in authResult) return authResult.error;

  const id = z.uuid().safeParse((await params).id);
  if (!id.success) return NextResponse.json({ error: "invalid" }, { status: 400 });
  await db.delete(savedPlaces).where(mine(id.data, authResult.userId));
  return NextResponse.json(await listPlaces(authResult.userId));
}
