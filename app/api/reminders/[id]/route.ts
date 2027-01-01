import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { requireUser } from "@/lib/api-auth";
import { db } from "@/lib/db";
import { reminders } from "@/lib/db/schema";
import { listReminders } from "@/lib/life-store";

type Context = { params: Promise<{ id: string }> };

/** Done and deleted are the same: the list holds only what is still to do. */
export async function DELETE(_req: Request, { params }: Context) {
  const authResult = await requireUser();
  if ("error" in authResult) return authResult.error;

  const id = z.uuid().safeParse((await params).id);
  if (!id.success) return NextResponse.json({ error: "invalid" }, { status: 400 });
  await db
    .delete(reminders)
    .where(and(eq(reminders.id, id.data), eq(reminders.userId, authResult.userId)));
  return NextResponse.json(await listReminders(authResult.userId));
}
