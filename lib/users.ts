import "server-only";
import { asc, desc, eq, sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { users } from "@/lib/db/schema";

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/**
 * Ignores case, because accounts registered before emails were normalized may
 * be stored with capitals. Two old accounts can differ only by case; then the
 * one spelled exactly as typed wins.
 */
export async function findUserByEmail(email: string) {
  const [user] = await getDb()
    .select()
    .from(users)
    .where(sql`lower(${users.email}) = ${normalizeEmail(email)}`)
    .orderBy(desc(eq(users.email, email.trim())), asc(users.createdAt))
    .limit(1);
  return user ?? null;
}
