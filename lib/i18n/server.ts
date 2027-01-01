import "server-only";
import { translate } from "@/lib/i18n/translate";
import type { Locale } from "@/lib/profile";
import { findProfile } from "@/lib/profile-store";

/** Falls back to Japanese: a reminder must go out even if this lookup fails. */
export async function getLocale(userId: string): Promise<Locale> {
  try {
    return (await findProfile(userId))?.locale ?? "ja";
  } catch (e) {
    console.error("locale lookup failed", e);
    return "ja";
  }
}

export async function getTr(userId: string) {
  const locale = await getLocale(userId);
  return {
    locale,
    tr: (ja: string, ...args: (string | number)[]) =>
      translate(locale, ja, ...args),
  };
}

/** The AI prompts ask for Japanese; this asks for the account's language. */
export function promptFor(locale: Locale, prompt: string): string {
  return locale === "vi" ? prompt.replaceAll("日本語", "ベトナム語") : prompt;
}
