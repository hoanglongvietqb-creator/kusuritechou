import { daily } from "@/lib/guide/articles/daily";
import { health } from "@/lib/guide/articles/health";
import { home } from "@/lib/guide/articles/home";
import { money } from "@/lib/guide/articles/money";
import { papers } from "@/lib/guide/articles/papers";
import { safety } from "@/lib/guide/articles/safety";
import type { Article } from "@/lib/guide/types";

/**
 * People act on these texts. Every deadline, amount and phone number was read
 * on the pages in `sources` on this day; do the same before changing one, and
 * write in our own words instead of copying. Read all pages again before
 * moving the date.
 */
export const CHECKED_ON = "2027-01-01";

export const ARTICLES: Article[] = [
  ...papers,
  ...money,
  ...health,
  ...home,
  ...daily,
  ...safety,
];
