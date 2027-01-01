/**
 * Accepts DATABASE_URL as people paste it: Neon's "psql '…'" command, a whole
 * `DATABASE_URL=…` line, quotes, spaces or line breaks around it.
 */
export function cleanDatabaseUrl(raw: string | undefined): string {
  return (raw ?? "")
    .trim()
    .replace(/^(export\s+)?DATABASE_URL\s*=\s*/, "")
    .replace(/^psql\s+/, "")
    .replace(/^["'`]+|["'`]+$/g, "")
    .trim();
}

export type DatabaseProblem =
  | "url_missing"
  | "url_invalid"
  | "url_password_hidden"
  | "url_localhost"
  | "host_not_found"
  | "login_refused"
  | "database_not_found"
  | "table_missing"
  | "other";

/** What is wrong with the address itself, or null. */
export function urlProblem(url: string): DatabaseProblem | null {
  if (!url) return "url_missing";
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return "url_invalid";
  }
  if (!/^postgres(ql)?:$/.test(parsed.protocol) || !parsed.hostname) {
    return "url_invalid";
  }
  // Neon shows the password as asterisks until "Show password" is pressed.
  if (/^\*+$/.test(decodeURIComponent(parsed.password))) return "url_password_hidden";
  if (["localhost", "127.0.0.1"].includes(parsed.hostname)) return "url_localhost";
  return null;
}

/** Sorts a failed query by its error code; never passes the message on. */
export function queryProblem(error: unknown): DatabaseProblem {
  for (let e = error; e instanceof Error; e = e.cause) {
    const code = (e as { code?: unknown }).code;
    if (code === "ENOTFOUND" || code === "EAI_AGAIN") return "host_not_found";
    if (code === "28P01" || code === "28000") return "login_refused";
    if (code === "3D000") return "database_not_found";
    if (code === "42P01" || code === "42703") return "table_missing";
  }
  return "other";
}
