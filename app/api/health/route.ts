import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { getGeminiModel, isGeminiConfigured } from "@/lib/gemini";
import { isPushConfigured } from "@/lib/push";
import { cleanDatabaseUrl, queryProblem, urlProblem } from "@/lib/db/url";

export const dynamic = "force-dynamic";

/** Added after the first release, by SQL that is run by hand. */
const NEWER_TABLES = [
  "user_profiles",
  "skill_practices",
  "saved_trips",
  "garbage_days",
  "saved_places",
  "reminders",
  "guide_checks",
];

async function missingTables(): Promise<string[]> {
  const rows = await db.execute<{ table_name: string }>(
    sql`select table_name from information_schema.tables where table_schema = 'public'`
  );
  const found = new Set(rows.map((r) => r.table_name));
  return NEWER_TABLES.filter((name) => !found.has(name));
}

/** Open to everyone, so it names the kind of problem and nothing else. */
export async function GET() {
  let problem = urlProblem(cleanDatabaseUrl(process.env.DATABASE_URL));
  let missing: string[] = [];
  if (!problem || problem === "url_localhost") {
    try {
      await db.select().from(users).limit(1);
      missing = await missingTables();
      problem = null;
    } catch (e) {
      console.error("health", e);
      problem ??= queryProblem(e);
    }
  }
  return NextResponse.json(
    {
      database: problem ?? "ok",
      missing,
      // Whether they are set, never what they are.
      push: isPushConfigured(),
      cron: !!process.env.CRON_SECRET,
      ai: isGeminiConfigured() && getGeminiModel(),
    },
    { status: problem ? 503 : 200 }
  );
}
