import { z } from "zod";
import { GARBAGE_KINDS } from "@/lib/garbage";

/** What a photo can turn out to be. */
export const SNAP_KINDS = ["document", "menu", "product", "garbage", "sign", "other"] as const;
export type SnapKind = (typeof SNAP_KINDS)[number];

export const MAX_ITEMS = 40;
export const MAX_QUESTION = 300;
/** Earlier questions and answers about the same photo. */
export const MAX_THREAD = 6;

export type Snap = {
  kind: SnapKind;
  title: string;
  summary: string;
  caution: string | null;
  /** Looks like a fraud; then nothing on it is offered as something to pay. */
  suspicious: boolean;
  steps: string[];
  amount: string | null;
  /** `text` is what is printed; `date` is null when it could not be confirmed from it. */
  deadlines: { label: string; text: string; date: string | null }[];
  items: {
    original: string;
    translated: string;
    price: string | null;
    note: string | null;
    avoids: string[];
  }[];
  garbageKind: string | null;
};

const text = (max: number) =>
  z
    .string()
    .catch("")
    .transform((s) => s.trim().slice(0, max));
const textOrNull = (max: number) => text(max).transform((s) => s || null);
/** A model's list: one bad entry must not cost the rest. */
const list = <T extends z.ZodType>(item: T, max: number) =>
  z
    .array(z.unknown())
    .catch([])
    .transform((all) =>
      all
        .flatMap((v) => {
          const parsed = item.safeParse(v);
          return parsed.success ? [parsed.data as z.output<T>] : [];
        })
        .slice(0, max)
    );

const rawSchema = z.object({
  kind: z.enum(SNAP_KINDS).catch("other"),
  title: text(120),
  summary: text(1200),
  caution: textOrNull(500),
  suspicious: z.boolean().catch(false),
  steps: list(z.string().trim().min(1).max(400), 8),
  amount: textOrNull(60),
  deadlines: list(z.object({ label: text(120), text: text(120), date: text(10) }), 5),
  items: list(
    z.object({
      original: text(120),
      translated: text(160),
      price: textOrNull(30),
      note: textOrNull(200),
      avoids: list(z.string(), 20),
    }),
    MAX_ITEMS
  ),
  garbageKind: z
    .string()
    .nullable()
    .catch(null)
    .transform((k) => (k && Object.hasOwn(GARBAGE_KINDS, k) ? k : null)),
});

/** Words that give an ingredient away; too many warnings are better than one too few. */
const AVOID_WORDS: Record<string, RegExp> = {
  pork: /豚|ぶた|ブタ|ポーク|とんかつ|トンカツ|カツ丼|かつ丼|チャーシュー|叉焼|ベーコン|ハム|ソーセージ|ウインナー|とんこつ|トンコツ|ラード|ラーメン|中華そば|つけ麺|[担坦]々|餃子|ギョーザ|シュウマイ|焼売|ゼラチン/,
  beef: /牛(?!乳|蒡)|ビーフ|ハンバーグ|カルビ|ステーキ/,
  seafood:
    /魚|海老|エビ|えび|蟹|カニ|かに|イカ|いか|タコ|たこ|鮭|サーモン|鮪|マグロ|まぐろ|鯖|サバ|さば|貝|牡蠣|カキフライ|あさり|ホタテ|寿司|すし|刺身|海鮮|シーフード|かつお|鰹|いくら|明太子|うなぎ|鰻/,
  raw: /刺身|寿司|すし|ユッケ|生卵|たたき|生ハム|海鮮丼|カルパッチョ/,
  spicy: /辛|キムチ|カレー|麻婆|担々|タンタン|チリ|わさび|唐辛子/,
  alcohol: /ビール|酒|ワイン|サワー|ハイボール|焼酎|みりん|カクテル|アルコール|ラム/,
  dairy: /乳|ミルク|チーズ|バター|クリーム|ヨーグルト|ラテ|グラタン|ドリア|アイス/,
  nuts: /ナッツ|アーモンド|くるみ|クルミ|胡桃|ピーナ|落花生|[担坦]々|杏仁|ピスタチオ/,
};

const plain = (s: string) => s.normalize("NFKC");

/**
 * The model's date, only if the day printed on the paper says the same. A date
 * that was worked out or misread comes back null, for the person to fill in.
 */
export function confirmedDate(printed: string, date: string): string | null {
  const wanted = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!wanted || new Date(`${date}T00:00:00Z`).toJSON()?.slice(0, 10) !== date) return null;
  const [year, month, day] = wanted.slice(1).map(Number);
  const pattern =
    /(?:(令和|R)\s*(\d{1,2}|元)|(\d{4}))?\s*[年./-]?\s*(\d{1,2})\s*[月./-]\s*(\d{1,2})(?!\d)/g;
  for (const m of plain(printed).matchAll(pattern)) {
    const printedYear = m[1] ? 2018 + (m[2] === "元" ? 1 : Number(m[2])) : m[3] && Number(m[3]);
    if (Number(m[4]) === month && Number(m[5]) === day && (!printedYear || printedYear === year)) {
      return date;
    }
  }
  return null;
}

/** Null when there is nothing to show. `avoids` is the person's own list. */
export function cleanSnap(raw: unknown, avoids: string[]): Snap | null {
  const parsed = rawSchema.safeParse(raw);
  if (!parsed.success || !parsed.data.title || !parsed.data.summary) return null;
  const snap = parsed.data;
  return {
    ...snap,
    amount: snap.suspicious ? null : snap.amount,
    deadlines: (snap.suspicious ? [] : snap.deadlines)
      .filter((d) => d.label || d.text)
      .map((d) => ({ ...d, date: confirmedDate(d.text, d.date) })),
    items: snap.items
      .filter((i) => i.original || i.translated)
      .map((i) => ({
        ...i,
        avoids: avoids.filter(
          (a) =>
            i.avoids.includes(a) ||
            (Object.hasOwn(AVOID_WORDS, a)
              ? AVOID_WORDS[a].test(plain(i.original))
              : plain(i.original).includes(plain(a)))
        ),
      })),
  };
}

export const threadSchema = z
  .array(z.object({ question: z.string().max(MAX_QUESTION), answer: z.string().max(3000) }))
  .max(MAX_THREAD);
export type Thread = z.infer<typeof threadSchema>;

/** Fixed Japanese wording, so nothing depends on a translation at the counter. */
export const staffPhrase = (avoids: string[]) =>
  `私は次のものを口にできません。\n${avoids.join("、")}\nこの料理に入っていますか？`;
