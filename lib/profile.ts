import { z } from "zod";

export const LOCALES = ["ja", "vi"] as const;
export type Locale = (typeof LOCALES)[number];

export const PREFECTURES = [
  "tokyo",
  "kanagawa",
  "saitama",
  "chiba",
  "ibaraki",
  "tochigi",
  "gunma",
] as const;
export type Prefecture = (typeof PREFECTURES)[number];

export const PREFECTURE_LABEL: Record<Prefecture, Record<Locale, string>> = {
  tokyo: { ja: "東京都", vi: "Tokyo" },
  kanagawa: { ja: "神奈川県", vi: "Kanagawa" },
  saitama: { ja: "埼玉県", vi: "Saitama" },
  chiba: { ja: "千葉県", vi: "Chiba" },
  ibaraki: { ja: "茨城県", vi: "Ibaraki" },
  tochigi: { ja: "栃木県", vi: "Tochigi" },
  gunma: { ja: "群馬県", vi: "Gunma" },
};

export const MODULES = ["transit", "dining", "skills", "area", "health"] as const;
export type ModuleId = (typeof MODULES)[number];

/** Saved as the key, so the label follows the language; free text is kept as is. */
export const TAGS = {
  likes: {
    ramen: { ja: "ラーメン", vi: "Ramen" },
    sushi: { ja: "寿司", vi: "Sushi" },
    yakiniku: { ja: "焼肉", vi: "Thịt nướng" },
    izakaya: { ja: "居酒屋", vi: "Izakaya" },
    udon_soba: { ja: "うどん・そば", vi: "Udon, soba" },
    curry: { ja: "カレー", vi: "Cà ri" },
    cafe: { ja: "カフェ", vi: "Cà phê" },
    vietnamese: { ja: "ベトナム料理", vi: "Món Việt" },
    korean: { ja: "韓国料理", vi: "Món Hàn" },
    italian: { ja: "イタリアン", vi: "Món Ý" },
  },
  avoids: {
    pork: { ja: "豚肉", vi: "Thịt heo" },
    beef: { ja: "牛肉", vi: "Thịt bò" },
    seafood: { ja: "魚介類", vi: "Hải sản" },
    raw: { ja: "生もの", vi: "Đồ sống" },
    spicy: { ja: "辛いもの", vi: "Đồ cay" },
    alcohol: { ja: "お酒", vi: "Rượu bia" },
    dairy: { ja: "乳製品", vi: "Sữa" },
    nuts: { ja: "ナッツ", vi: "Các loại hạt" },
  },
  skills: {
    japanese: { ja: "日本語会話", vi: "Hội thoại tiếng Nhật" },
    jlpt: { ja: "JLPT対策", vi: "Luyện thi JLPT" },
    english: { ja: "英語", vi: "Tiếng Anh" },
    it: { ja: "IT・プログラミング", vi: "IT, lập trình" },
    cooking: { ja: "料理", vi: "Nấu ăn" },
    fitness: { ja: "運動", vi: "Tập thể dục" },
    money: { ja: "家計・お金", vi: "Quản lý chi tiêu" },
    driving: { ja: "運転免許", vi: "Bằng lái xe" },
  },
} as const satisfies Record<string, Record<string, Record<Locale, string>>>;
export type TagKind = keyof typeof TAGS;

export function tagLabel(kind: TagKind, value: string, locale: Locale): string {
  const known = TAGS[kind] as Record<string, Record<Locale, string>>;
  return Object.hasOwn(known, value) ? known[value][locale] : value;
}

export const MAX_TAGS = 20;
export const MAX_NOTES = 30;
export const MAX_NOTE_LENGTH = 200;

const unique = (list: string[]) => [...new Set(list)];
const place = z
  .string()
  .trim()
  .max(40)
  .transform((v) => v || null)
  .nullable();
const tags = z
  .array(z.string().trim().min(1).max(40))
  .max(MAX_TAGS)
  .transform(unique);

const fields = {
  locale: z.enum(LOCALES),
  prefecture: z.enum(PREFECTURES).nullable(),
  city: place,
  homeStation: place,
  workStation: place,
  leaveHomeAt: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
    .nullable(),
  likes: tags,
  avoids: tags,
  skills: tags,
  modules: z
    .array(z.enum(MODULES))
    .transform((list) => [...new Set(list)]),
  notes: z
    .array(z.string().trim().min(1).max(MAX_NOTE_LENGTH))
    .max(MAX_NOTES)
    .transform(unique),
};

export const profilePatchSchema = z.object(fields).partial();
export type ProfilePatch = z.infer<typeof profilePatchSchema>;
export type Profile = Required<ProfilePatch> & { onboarded: boolean };

export const EMPTY_PROFILE: Profile = {
  locale: "ja",
  prefecture: null,
  city: null,
  homeStation: null,
  workStation: null,
  leaveHomeAt: null,
  likes: [],
  avoids: [],
  skills: [],
  modules: [],
  notes: [],
  onboarded: false,
};

/** What the person's own words can fill in. */
const DRAFT_FIELDS = [
  "prefecture",
  "city",
  "homeStation",
  "workStation",
  "leaveHomeAt",
  "likes",
  "avoids",
  "skills",
] as const;
export type ProfileDraft = Pick<ProfilePatch, (typeof DRAFT_FIELDS)[number]>;

/** Model output is untrusted: keep each field only if it is valid and not empty. */
export function cleanDraft(raw: unknown): ProfileDraft {
  if (!raw || typeof raw !== "object") return {};
  const draft: Record<string, unknown> = {};
  for (const key of DRAFT_FIELDS) {
    const parsed = fields[key].safeParse((raw as Record<string, unknown>)[key]);
    if (!parsed.success || parsed.data === null) continue;
    if (Array.isArray(parsed.data) && parsed.data.length === 0) continue;
    draft[key] = parsed.data;
  }
  return draft as ProfileDraft;
}

/** Adds what the assistant learned. Lists only grow; removing is done by hand. */
export function mergeLearned(profile: Profile, raw: unknown): ProfilePatch {
  const draft = cleanDraft(raw);
  const patch: ProfilePatch = { ...draft };
  for (const key of ["likes", "avoids", "skills"] as const) {
    if (draft[key]) {
      patch[key] = unique([...profile[key], ...draft[key]]).slice(0, MAX_TAGS);
    }
  }
  const note = z
    .string()
    .trim()
    .min(1)
    .max(MAX_NOTE_LENGTH)
    .safeParse((raw as { note?: unknown } | null)?.note);
  if (note.success) {
    // The newest stay when full.
    patch.notes = unique([...profile.notes, note.data]).slice(-MAX_NOTES);
  }
  return patch;
}

/** The part of a profile that is edited in the form. */
export function profileFormValues(p: Profile) {
  return Object.fromEntries(DRAFT_FIELDS.map((key) => [key, p[key]])) as Pick<
    Profile,
    (typeof DRAFT_FIELDS)[number]
  >;
}

/** The first set of home cards: what the answers give us something to show for. */
export function suggestModules(
  p: Pick<Profile, "homeStation" | "workStation" | "skills">
): ModuleId[] {
  return MODULES.filter((m) => {
    if (m === "transit") return !!p.homeStation || !!p.workStation;
    if (m === "skills") return p.skills.length > 0;
    return true;
  });
}

/** "新宿" and "Shinjuku" are found as stations; "新宿駅" is left alone. */
export function stationName(name: string): string {
  return /駅$|station$/i.test(name) ? name : `${name}駅`;
}

export function mapsSearchUrl(query: string): string {
  return `https://www.google.com/maps/search/?${new URLSearchParams({ api: "1", query })}`;
}

export function transitUrl(from: string, to: string): string {
  return `https://www.google.com/maps/dir/?${new URLSearchParams({
    api: "1",
    origin: stationName(from),
    destination: stationName(to),
    travelmode: "transit",
  })}`;
}

export function webSearchUrl(query: string): string {
  return `https://www.google.com/search?${new URLSearchParams({ q: query })}`;
}

/** The city's own collection calendar; in Japanese, which finds more. */
export function garbageSearchUrl(p: Pick<Profile, "prefecture" | "city">): string {
  const prefecture = p.prefecture ? PREFECTURE_LABEL[p.prefecture].ja : "";
  return webSearchUrl(`${prefecture} ${p.city ?? ""} ごみ 収集日 カレンダー`.trim());
}

/** Where the city helps foreigners; in Japanese, which finds more. */
export function officeSearchUrl(p: Pick<Profile, "prefecture" | "city">): string {
  const prefecture = p.prefecture ? PREFECTURE_LABEL[p.prefecture].ja : "";
  return webSearchUrl(`${prefecture} ${p.city ?? ""} 役所 外国人相談 窓口`.trim());
}

/** Minutes from now ("HH:mm") until leaving; null once it has passed. */
export function minutesUntil(now: string, target: string): number | null {
  const toMinutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
  const diff = toMinutes(target) - toMinutes(now);
  return diff >= 0 ? diff : null;
}
