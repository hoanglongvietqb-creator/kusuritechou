import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { desc } from "drizzle-orm";
import { z } from "zod";
import { requireAdmin } from "@/lib/api-auth";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { getTr } from "@/lib/i18n/server";
import { MIN_PASSWORD_LENGTH, newPasswordSchema } from "@/lib/passwords";
import { findUserByEmail, isAdminEmail, normalizeEmail } from "@/lib/users";

/** Account details only; health data is never exposed to admins. */
export async function GET() {
  const authResult = await requireAdmin();
  if ("error" in authResult) return authResult.error;

  const list = await db
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
      status: users.status,
      mustChangePassword: users.mustChangePassword,
      lastLoginAt: users.lastLoginAt,
    })
    .from(users)
    .orderBy(desc(users.createdAt));

  return NextResponse.json(
    list.map((u) => ({ ...u, isAdmin: isAdminEmail(u.email) }))
  );
}

const schema = z.object({
  email: z.string().trim().pipe(z.email()),
  name: z.string().trim().max(100).optional(),
  password: newPasswordSchema,
});

export async function POST(req: Request) {
  const authResult = await requireAdmin();
  if ("error" in authResult) return authResult.error;

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    const { tr } = await getTr(authResult.userId);
    return NextResponse.json(
      {
        error: tr(
          "メールアドレスと、{0}文字以上の初期パスワードを入力してください",
          MIN_PASSWORD_LENGTH
        ),
      },
      { status: 400 }
    );
  }

  const email = normalizeEmail(parsed.data.email);
  const duplicate = () =>
    NextResponse.json(
      { error: "このメールは既に登録されています" },
      { status: 409 }
    );
  if (await findUserByEmail(email)) return duplicate();

  const [created] = await db
    .insert(users)
    .values({
      email,
      name: parsed.data.name || email.split("@")[0],
      passwordHash: await bcrypt.hash(parsed.data.password, 12),
      mustChangePassword: true,
      createdAt: new Date(),
    })
    .onConflictDoNothing()
    .returning({ id: users.id });
  if (!created) return duplicate();

  return NextResponse.json(created, { status: 201 });
}
