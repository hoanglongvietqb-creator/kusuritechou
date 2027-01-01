import { VI } from "@/lib/i18n/vi";
import type { Locale } from "@/lib/profile";

/**
 * Looks text up by its Japanese original. `{0}`, `{1}`… are filled from `args`.
 * Text without a translation, such as what people typed themselves, is returned
 * as it is. lib/i18n/translate.test.ts fails when the code uses a missing one.
 */
export function translate(
  locale: Locale,
  ja: string,
  ...args: (string | number)[]
): string {
  const text = locale === "vi" && Object.hasOwn(VI, ja) ? VI[ja] : ja;
  return args.length === 0
    ? text
    : text.replace(/\{(\d+)\}/g, (_, i) => String(args[Number(i)] ?? ""));
}
