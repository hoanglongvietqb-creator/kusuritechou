import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/api-auth";
import { profilePatchSchema } from "@/lib/profile";
import { getProfile, saveProfile } from "@/lib/profile-store";

const patchSchema = profilePatchSchema.extend({
  onboarded: z.literal(true).optional(),
});

export async function GET() {
  const authResult = await requireUser();
  if ("error" in authResult) return authResult.error;
  return NextResponse.json(await getProfile(authResult.userId));
}

export async function PATCH(req: Request) {
  const authResult = await requireUser();
  if ("error" in authResult) return authResult.error;

  const parsed = patchSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }
  const { onboarded, ...patch } = parsed.data;
  await saveProfile(authResult.userId, {
    ...patch,
    ...(onboarded && { onboardedAt: new Date() }),
  });
  return NextResponse.json(await getProfile(authResult.userId));
}
