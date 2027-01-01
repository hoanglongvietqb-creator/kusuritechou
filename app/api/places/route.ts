import { NextResponse } from "next/server";
import { requireUser } from "@/lib/api-auth";
import { db } from "@/lib/db";
import { savedPlaces } from "@/lib/db/schema";
import { listPlaces } from "@/lib/life-store";
import { MAX_PLACES, placeSchema } from "@/lib/places";

export async function GET() {
  const authResult = await requireUser();
  if ("error" in authResult) return authResult.error;
  return NextResponse.json(await listPlaces(authResult.userId));
}

export async function POST(req: Request) {
  const authResult = await requireUser();
  if ("error" in authResult) return authResult.error;

  const parsed = placeSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }
  if ((await listPlaces(authResult.userId)).length >= MAX_PLACES) {
    return NextResponse.json({ error: "full" }, { status: 409 });
  }
  await db.insert(savedPlaces).values({ userId: authResult.userId, ...parsed.data });
  return NextResponse.json(await listPlaces(authResult.userId), { status: 201 });
}
