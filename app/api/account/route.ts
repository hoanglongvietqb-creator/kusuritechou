import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { requireUser } from "@/lib/api-auth";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { allowPasswordCheck } from "@/lib/login-limit";
import { findProfile } from "@/lib/profile-store";

const schema = z.object({ password: z.string().min(1) });

export async function GET() {
  const authResult = await requireUser({ allowPasswordChange: true });
  if ("error" in authResult) return authResult.error;

  const { userId, email, isAdmin, mustChangePassword } = authResult;
  const profile = await findProfile(userId);
  return NextResponse.json({
    email,
    isAdmin,
    mustChangePassword,
    locale: profile?.locale ?? null,
    onboarded: profile?.onboarded ?? false,
  });
}

/** Permanently deletes the account; every user-owned table cascades. */
export async function DELETE(req: Request) {
  const authResult = await requireUser();
  if ("error" in authResult) return authResult.error;

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "パスワードを入力してください" },
      { status: 400 }
    );
  }

  if (!(await allowPasswordCheck(authResult.userId))) {
    return NextResponse.json(
      { error: "試行回数が多すぎます。15分ほど待ってからお試しください。" },
      { status: 429 }
    );
  }

  const [user] = await db
    .select({ passwordHash: users.passwordHash })
    .from(users)
    .where(eq(users.id, authResult.userId))
    .limit(1);

  const valid =
    !!user?.passwordHash &&
    (await bcrypt.compare(parsed.data.password, user.passwordHash));
  if (!valid) {
    return NextResponse.json(
      { error: "パスワードが正しくありません" },
      { status: 403 }
    );
  }

  await db.delete(users).where(eq(users.id, authResult.userId));
  return NextResponse.json({ ok: true });
}
