import { NextResponse } from "next/server";
import { requireUser } from "@/lib/api-auth";
import { db } from "@/lib/db";
import { savedTrips } from "@/lib/db/schema";
import { listTrips } from "@/lib/life-store";
import { MAX_TRIPS, tripSchema } from "@/lib/trips";

export async function GET() {
  const authResult = await requireUser();
  if ("error" in authResult) return authResult.error;
  return NextResponse.json(await listTrips(authResult.userId));
}

export async function POST(req: Request) {
  const authResult = await requireUser();
  if ("error" in authResult) return authResult.error;

  const parsed = tripSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }
  if ((await listTrips(authResult.userId)).length >= MAX_TRIPS) {
    return NextResponse.json({ error: "full" }, { status: 409 });
  }
  await db.insert(savedTrips).values({ userId: authResult.userId, ...parsed.data });
  return NextResponse.json(await listTrips(authResult.userId), { status: 201 });
}
