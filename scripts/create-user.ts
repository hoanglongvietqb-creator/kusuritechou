/** Creates the first account on a new database: npm run user:create -- <email> */
import "dotenv/config";
import bcrypt from "bcryptjs";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { users } from "../lib/db/schema";
import { generateTemporaryPassword } from "../lib/passwords";

async function main() {
  const email = process.argv[2]?.trim().toLowerCase();
  if (!email?.includes("@") || !process.env.DATABASE_URL) {
    throw new Error("Usage: DATABASE_URL=... npm run user:create -- <email>");
  }
  const client = postgres(process.env.DATABASE_URL, { prepare: false });
  try {
    const password = generateTemporaryPassword();
    const [created] = await drizzle(client)
      .insert(users)
      .values({
        email,
        name: email.split("@")[0],
        passwordHash: await bcrypt.hash(password, 12),
        mustChangePassword: true,
      })
      .onConflictDoNothing()
      .returning({ id: users.id });
    console.log(
      created
        ? `ID: ${email}\nTemporary password: ${password}`
        : `${email} already exists; nothing changed.`
    );
  } finally {
    await client.end();
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
