/**
 * Adds the newer tables to the database this deployment will use, so that code
 * and database cannot go out of step. A failure stops the deploy and the
 * running version stays.
 */
import { readFileSync } from "node:fs";
import postgres from "postgres";
import { cleanDatabaseUrl } from "../lib/db/url";

async function main() {
  if (process.env.VERCEL_ENV !== "production" && !process.argv.includes("--force")) {
    console.log("create-tables: not a production deploy, skipped");
    return;
  }
  const sql = postgres(cleanDatabaseUrl(process.env.DATABASE_URL), {
    prepare: false,
    max: 1,
    connect_timeout: 20,
    onnotice: () => {},
  });
  try {
    await sql.begin(async (tx) => {
      // Rather give up than keep people waiting for a lock.
      await tx`set local lock_timeout = '5s'`;
      await tx.unsafe(readFileSync("scripts/tables.sql", "utf8"));
    });
    console.log("create-tables: done");
  } finally {
    await sql.end();
  }
}

main().catch((e) => {
  // The code only: the message could hold the address.
  console.error("create-tables failed:", (e as { code?: string }).code ?? "unknown");
  process.exit(1);
});
