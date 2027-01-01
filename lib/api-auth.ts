import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { isAdminEmail } from "@/lib/users";

function deny(error: string, code: string, status: number) {
  return { error: NextResponse.json({ error, code }, { status }) };
}

/**
 * The signed-in user, checked against the database on every request so that
 * disabling an account or changing its password takes effect at once.
 */
export async function requireUser(options?: {
  /** For the few endpoints usable before the first password change. */
  allowPasswordChange?: boolean;
}) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return deny("認証が必要です", "signed_out", 401);

  const [user] = await db
    .select({
      email: users.email,
      status: users.status,
      mustChangePassword: users.mustChangePassword,
      sessionVersion: users.sessionVersion,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (
    !user ||
    user.status !== "active" ||
    user.sessionVersion !== session.user.sessionVersion
  ) {
    return deny("認証が必要です", "signed_out", 401);
  }
  if (user.mustChangePassword && !options?.allowPasswordChange) {
    return deny("パスワードを変更してください", "password_change_required", 403);
  }
  return {
    userId,
    email: user.email,
    mustChangePassword: user.mustChangePassword,
    isAdmin: isAdminEmail(user.email),
  };
}

export async function requireAdmin() {
  const result = await requireUser();
  if ("error" in result) return result;
  if (!result.isAdmin) return deny("権限がありません", "forbidden", 403);
  return result;
}
