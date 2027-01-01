import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { eq, sql } from "drizzle-orm";
import { z } from "zod";
import { requireAdmin } from "@/lib/api-auth";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { newPasswordSchema } from "@/lib/passwords";

const schema = z.union([
  z.strictObject({ status: z.enum(["active", "disabled"]) }),
  z.strictObject({ password: newPasswordSchema }),
]);

/** Enable or disable an account, or give it a new temporary password. */
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authResult = await requireAdmin();
  if ("error" in authResult) return authResult.error;

  const id = z.uuid().safeParse((await params).id);
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!id.success || !parsed.success) {
    return NextResponse.json({ error: "入力が無効です" }, { status: 400 });
  }
  // Would lock the admin out, with nobody left to undo it.
  if (id.data === authResult.userId) {
    return NextResponse.json(
      { error: "自分のアカウントはここでは変更できません" },
      { status: 400 }
    );
  }

  const change =
    "status" in parsed.data
      ? { status: parsed.data.status }
      : {
          passwordHash: await bcrypt.hash(parsed.data.password, 12),
          mustChangePassword: true,
        };
  const [updated] = await db
    .update(users)
    // The new version signs the user out everywhere.
    .set({ ...change, sessionVersion: sql`${users.sessionVersion} + 1` })
    .where(eq(users.id, id.data))
    .returning({ id: users.id });

  if (!updated) {
    return NextResponse.json({ error: "見つかりません" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
