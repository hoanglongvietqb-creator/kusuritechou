import { CITY_GUIDES } from "@/lib/city/cities";
import type { CityGuide } from "@/lib/city/types";
import type { Profile } from "@/lib/profile";
import { findCity } from "@/lib/warnings";

/** The guide of the city in the profile, if there is one. */
export function guideOf(p: Pick<Profile, "prefecture" | "city">): CityGuide | null {
  if (!p.prefecture) return null;
  const ja = findCity(p.prefecture, p.city)[0]?.ja;
  // Large cities are listed in parts, like "千葉市".
  return CITY_GUIDES.find((c) => c.prefecture === p.prefecture && c.ja === ja) ?? null;
}
