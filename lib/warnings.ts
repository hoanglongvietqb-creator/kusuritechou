import { z } from "zod";
import CITIES from "@/lib/kanto-cities.json";
import type { Prefecture } from "@/lib/profile";
import {
  ISLANDS,
  levelOf,
  OFFICE,
  REGION,
  type AreaWarnings,
  type Warnings,
} from "@/lib/warning-labels";

/** What the agency's own warning page loads: the state of every area in Japan. */
export const WARNINGS_URL = "https://www.jma.go.jp/bosai/warning/data/r8/map.json";

type City = { code: string; region: string; ja: string; en: string };
const cities = (CITIES as string[][]).map(([code, region, ja, en]): City => ({ code, region, ja, en }));

const SUFFIX: [RegExp, string][] = [
  [/[\s-]*(ku|ward)$/, "区"],
  [/[\s-]*(shi|city)$/, "市"],
  [/[\s-]*(machi|cho|town)$/, "町"],
  [/[\s-]*(mura|son|village)$/, "村"],
];
const PREFIX: [RegExp, string][] = [
  [/^(quan|q\.)\s*/, "区"],
  [/^(thanh pho|tp\.?)\s*/, "市"],
];

const fold = (s: string) =>
  s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase().trim();

/**
 * The area codes of what someone typed as their city; large cities have two.
 * Empty unless exactly one city fits: a wrong area is worse than a wide one.
 */
export function findCity(prefecture: Prefecture, typed: string | null): City[] {
  if (!typed?.trim()) return [];
  const here = cities.filter((c) => c.code.startsWith(OFFICE[prefecture].slice(0, 2)));
  const ja = typed.normalize("NFKC").replace(/\s/g, "").replace(/^(東京都|..県|神奈川県)/, "");
  const only = (found: City[]) =>
    new Set(found.map((c) => c.ja)).size === 1 ? found : [];

  const japanese = only(
    here.filter(
      (c) =>
        ja === c.ja ||
        ja === c.ja.slice(0, -1) ||
        // "横浜市港北区" is in 横浜市
        (c.ja.endsWith("市") && ja.startsWith(c.ja) && ja.endsWith("区"))
    )
  );
  if (japanese.length > 0) return japanese;

  const name = fold(typed);
  const exact = only(here.filter((c) => fold(c.en) === name));
  if (exact.length > 0) return exact;
  for (const [pattern, kind] of [...SUFFIX, ...PREFIX]) {
    if (!pattern.test(name)) continue;
    const bare = name.replace(pattern, "");
    const found = only(here.filter((c) => c.ja.endsWith(kind) && fold(c.en) === bare));
    if (found.length > 0) return found;
  }
  return [];
}

const itemSchema = z.object({
  areaCode: z.string(),
  kinds: z.array(z.object({ code: z.string().optional(), status: z.string() })),
});
const mapSchema = z
  .array(
    z.object({
      controlDatetime: z.iso.datetime(),
      warning: z.object({
        class10Items: z.array(itemSchema),
        class20Items: z.array(itemSchema),
      }),
    })
  )
  .min(1);

/** Something is always being announced somewhere in Japan. */
const STALE_MS = 24 * 60 * 60 * 1000;

/** Null when the answer cannot be trusted; never "no warnings" by mistake. */
export function readWarnings(
  raw: unknown,
  prefecture: Prefecture,
  typedCity: string | null,
  now: Date
): Warnings | null {
  const parsed = mapSchema.safeParse(raw);
  if (!parsed.success) return null;
  const newest = Math.max(...parsed.data.map((r) => Date.parse(r.controlDatetime)));
  if (now.getTime() - newest > STALE_MS) return null;

  const read = (items: "class10Items" | "class20Items", areas: string[]) => {
    const rows = parsed.data.flatMap((r) =>
      r.warning[items].filter((i) => areas.includes(i.areaCode))
    );
    if (areas.some((a) => !rows.some((r) => r.areaCode === a))) return null;
    const active = rows
      .flatMap((r) => r.kinds)
      .filter((k) => k.code && k.status !== "解除")
      .map((k) => k.code!);
    // An unknown kind could be anything, so it goes first.
    const rank = (code: string) => levelOf(code) || 9;
    return [...new Set(active)].sort((a, b) => rank(b) - rank(a));
  };

  const city = findCity(prefecture, typedCity);
  if (city.length > 0) {
    const codes = read("class20Items", city.map((c) => c.code));
    return codes && { city: city[0].ja, areas: [{ region: null, codes }] };
  }
  const regions = Object.keys(REGION).filter(
    (r) => r.startsWith(OFFICE[prefecture].slice(0, 2)) && !ISLANDS.includes(r)
  );
  const areas: AreaWarnings[] = [];
  for (const region of regions) {
    const codes = read("class10Items", [region]);
    if (!codes) return null;
    areas.push({ region: REGION[region], codes });
  }
  return { city: null, areas };
}
