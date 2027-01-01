import "server-only";
import { createHmac } from "crypto";
import { eq, lt, sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { authRateLimits } from "@/lib/db/schema";
import { normalizeEmail } from "@/lib/users";

const WINDOW_MS = 15 * 60 * 1000;

/** One person retrying from one place. */
const PER_EMAIL_AND_IP = 10;
/** One account attacked from many addresses. */
const PER_EMAIL = 30;
/** One address trying many accounts; roomy because households share an IP. */
const PER_IP = 50;
const PER_USER_PASSWORD_CHECK = 10;

/** Keyed hash, so the table holds no readable emails or IP addresses. */
function hashKey(...parts: string[]): string {
  return createHmac("sha256", process.env.AUTH_SECRET ?? "")
    .update(JSON.stringify(parts))
    .digest("hex");
}

/**
 * Counts an attempt and says whether it is allowed. Kept in the database
 * because serverless instances do not share memory; a single upsert so that
 * parallel attempts cannot slip past the limit.
 */
async function hit(key: string, limit: number): Promise<boolean> {
  const now = new Date();
  const nowSql = sql`${now.toISOString()}::timestamptz`;
  const resetAt = new Date(now.getTime() + WINDOW_MS);
  const [row] = await getDb()
    .insert(authRateLimits)
    .values({ key, count: 1, resetAt })
    .onConflictDoUpdate({
      target: authRateLimits.key,
      set: {
        count: sql`case when ${authRateLimits.resetAt} <= ${nowSql} then 1 else ${authRateLimits.count} + 1 end`,
        resetAt: sql`case when ${authRateLimits.resetAt} <= ${nowSql} then excluded.reset_at else ${authRateLimits.resetAt} end`,
      },
    })
    .returning({ count: authRateLimits.count });
  return row.count <= limit;
}

async function clear(key: string) {
  await getDb().delete(authRateLimits).where(eq(authRateLimits.key, key));
}

function loginKey(email: string, ip: string) {
  return hashKey("login", normalizeEmail(email), ip);
}

/** Call before checking the password. */
export async function allowLoginAttempt(
  email: string,
  ip: string
): Promise<boolean> {
  await getDb()
    .delete(authRateLimits)
    .where(lt(authRateLimits.resetAt, new Date()));

  // Narrowest first: a blocked client must not use up the wider limits.
  return (
    (await hit(loginKey(email, ip), PER_EMAIL_AND_IP)) &&
    (await hit(hashKey("login-ip", ip), PER_IP)) &&
    (await hit(hashKey("login-email", normalizeEmail(email)), PER_EMAIL))
  );
}

export async function clearLoginAttempts(email: string, ip: string) {
  await clear(loginKey(email, ip));
}

/** For re-entering the password while signed in, e.g. account deletion. */
export function allowPasswordCheck(userId: string): Promise<boolean> {
  return hit(hashKey("password-check", userId), PER_USER_PASSWORD_CHECK);
}
