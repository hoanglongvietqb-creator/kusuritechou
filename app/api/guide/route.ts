import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { requireUser } from "@/lib/api-auth";
import { db } from "@/lib/db";
import { guideChecks } from "@/lib/db/schema";
import { TODO_IDS } from "@/lib/guide/situations";

const schema = z.object({
  todo: z.string().refine((id) => TODO_IDS.has(id)),
  done: z.boolean(),
});

async function listChecks(userId: string): Promise<string[]> {
  const rows = await db
    .select({ todo: guideChecks.todo })
    .from(guideChecks)
    .where(eq(guideChecks.userId, userId));
  return rows.map((r) => r.todo);
}

export async function GET() {
  const authResult = await requireUser();
  if ("error" in authResult) return authResult.error;
  return NextResponse.json(await listChecks(authResult.userId));
}

/** Ticks one thing to do, or takes that back. */
export async function PUT(req: Request) {
  const authResult = await requireUser();
  if ("error" in authResult) return authResult.error;
  const { userId } = authResult;

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const { todo, done } = parsed.data;
  if (done) {
    await db.insert(guideChecks).values({ userId, todo }).onConflictDoNothing();
  } else {
    await db
      .delete(guideChecks)
      .where(and(eq(guideChecks.userId, userId), eq(guideChecks.todo, todo)));
  }
  return NextResponse.json(await listChecks(userId));
}
