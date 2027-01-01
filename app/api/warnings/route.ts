import { NextResponse } from "next/server";
import { requireUser } from "@/lib/api-auth";
import { getProfile } from "@/lib/profile-store";
import { getWarnings } from "@/lib/warnings-service";

/** `warnings` is null when it could not be found out. */
export async function GET() {
  const authResult = await requireUser();
  if ("error" in authResult) return authResult.error;
  const { prefecture, city } = await getProfile(authResult.userId);
  if (!prefecture) return NextResponse.json({ prefecture: null, warnings: null });
  return NextResponse.json({ prefecture, warnings: await getWarnings(prefecture, city) });
}
