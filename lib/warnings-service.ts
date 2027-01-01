import "server-only";
import type { Prefecture } from "@/lib/profile";
import type { Warnings } from "@/lib/warning-labels";
import { readWarnings, WARNINGS_URL } from "@/lib/warnings";

/** Null when it is not known; the screen must then say so. */
export async function getWarnings(
  prefecture: Prefecture,
  city: string | null,
  now = new Date()
): Promise<Warnings | null> {
  try {
    const res = await fetch(WARNINGS_URL, {
      next: { revalidate: 5 * 60 },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw new Error(`jma ${res.status}`);
    const warnings = readWarnings(await res.json(), prefecture, city, now);
    if (!warnings) throw new Error("jma: unexpected or old data");
    return warnings;
  } catch (e) {
    console.error("warnings", e);
    return null;
  }
}
