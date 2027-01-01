import { NextResponse } from "next/server";
import { requireUser } from "@/lib/api-auth";
import { db } from "@/lib/db";
import { garbageDays } from "@/lib/db/schema";
import { listGarbage } from "@/lib/life-store";
import { garbageSchema, MAX_GARBAGE } from "@/lib/garbage";

export async function GET() {
  const authResult = await requireUser();
  if ("error" in authResult) return authResult.error;
  return NextResponse.json(await listGarbage(authResult.userId));
}

export async function POST(req: Request) {
  const authResult = await requireUser();
  if ("error" in authResult) return authResult.error;

  const parsed = garbageSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }
  if ((await listGarbage(authResult.userId)).length >= MAX_GARBAGE) {
    return NextResponse.json({ error: "full" }, { status: 409 });
  }
  await db.insert(garbageDays).values({ userId: authResult.userId, ...parsed.data });
  return NextResponse.json(await listGarbage(authResult.userId), { status: 201 });
}
