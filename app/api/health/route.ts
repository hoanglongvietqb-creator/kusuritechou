import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { cleanDatabaseUrl, queryProblem, urlProblem } from "@/lib/db/url";

export const dynamic = "force-dynamic";

/** Open to everyone, so it names the kind of problem and nothing else. */
export async function GET() {
  let problem = urlProblem(cleanDatabaseUrl(process.env.DATABASE_URL));
  if (!problem || problem === "url_localhost") {
    try {
      await db.select().from(users).limit(1);
      problem = null;
    } catch (e) {
      console.error("health", e);
      problem ??= queryProblem(e);
    }
  }
  return NextResponse.json(
    { database: problem ?? "ok" },
    { status: problem ? 503 : 200 }
  );
}
