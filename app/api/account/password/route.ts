import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { eq, sql } from "drizzle-orm";
import { z } from "zod";
import { requireUser } from "@/lib/api-auth";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { getTr } from "@/lib/i18n/server";
import { allowPasswordCheck } from "@/lib/login-limit";
import { MIN_PASSWORD_LENGTH, newPasswordSchema } from "@/lib/passwords";

const schema = z.object({
  currentPassword: z.string().min(1),
  newPassword: newPasswordSchema,
});

export async function POST(req: Request) {
  const authResult = await requireUser({ allowPasswordChange: true });
  if ("error" in authResult) return authResult.error;

  const fail = (error: string, status: number) =>
    NextResponse.json({ error }, { status });

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    const { tr } = await getTr(authResult.userId);
    return fail(
      tr("新しいパスワードは{0}文字以上で入力してください", MIN_PASSWORD_LENGTH),
      400
    );
  }
  const { currentPassword, newPassword } = parsed.data;
  if (currentPassword === newPassword) {
    return fail("今のパスワードとは違うものにしてください", 400);
  }
  if (!(await allowPasswordCheck(authResult.userId))) {
    return fail("試行回数が多すぎます。15分ほど待ってからお試しください。", 429);
  }

  const [user] = await db
    .select({ passwordHash: users.passwordHash })
    .from(users)
    .where(eq(users.id, authResult.userId))
    .limit(1);
  if (
    !user?.passwordHash ||
    !(await bcrypt.compare(currentPassword, user.passwordHash))
  ) {
    return fail("今のパスワードが正しくありません", 403);
  }

  await db
    .update(users)
    .set({
      passwordHash: await bcrypt.hash(newPassword, 12),
      mustChangePassword: false,
      // Signs out every other device.
      sessionVersion: sql`${users.sessionVersion} + 1`,
    })
    .where(eq(users.id, authResult.userId));
  return NextResponse.json({ ok: true });
}
