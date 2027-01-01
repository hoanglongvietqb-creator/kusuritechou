/**
 * Matches the ministry's facilities, which come without phone numbers, to the
 * regional bureau's list of insured facilities, which has them. Used only by
 * scripts/build-facilities.ts.
 *
 * Calling the wrong clinic is worse than having no number, so a number is used
 * only when both the address and the name agree and nothing else competes.
 */

const KANJI = "〇一二三四五六七八九";

function kanjiNumber(text: string): string {
  if (!/[十百]/.test(text)) {
    return [...text].map((c) => KANJI.indexOf(c)).join("");
  }
  let total = 0;
  let digit = 0;
  for (const c of text) {
    if (c === "百" || c === "十") {
      total += (digit || 1) * (c === "百" ? 100 : 10);
      digit = 0;
    } else {
      digit = KANJI.indexOf(c);
    }
  }
  return String(total + digit);
}

/** Town and block number without the building; null when there is no number. */
export function addressKey(address: string): string | null {
  const text = address
    .normalize("NFKC")
    .replace(/^〒\d{3}\D\d{4}/, "")
    .replace(/\s/g, "")
    .replace(/^(東京都|北海道|京都府|大阪府|.{2,3}県)/, "")
    .replace(
      /([〇一二三四五六七八九十百]+)(?=丁目|番|号|-|の|地割)/g,
      (_, n: string) => kanjiNumber(n)
    )
    .replace(/大字|字/g, "")
    .replace(/[ヶがヵ]/g, "ケ")
    .replace(/丁目|番地の?|番|号|の(?=\d)|[‐−–—ー―－](?=\d)/g, "-");
  const key = text.match(/^\D+?\d+(?:-+\d+)*/)?.[0];
  return key?.replace(/-+/g, "-") ?? null;
}

const CORPORATION =
  /(医療|社会医療|特定医療|社会福祉|一般社団|一般財団|公益社団|公益財団|独立行政|地方独立行政|国立大学|学校|宗教)法人(社団|財団)?/g;

const squash = (s: string) => s.replace(/[\s・\-‐ー()「」]/g, "").toLowerCase();

/** One list leaves out the operator's name that the other puts in front. */
export function sameFacilityName(a: string, b: string): boolean {
  const [x, y] = [a, b].map((name) => {
    const words = name
      .normalize("NFKC")
      .replace(CORPORATION, " ")
      .trim()
      .split(/\s+/);
    return { full: squash(words.join("")), last: squash(words.at(-1) ?? "") };
  });
  if (!x.full || !y.full) return false;
  return (
    x.full === y.full ||
    (y.full.length >= 4 && x.full.endsWith(y.full)) ||
    (x.full.length >= 4 && y.full.endsWith(x.full)) ||
    (x.last.length >= 5 && x.last === y.last)
  );
}

export function cleanPhone(raw: string): string | null {
  const phone = raw.normalize("NFKC").trim();
  return /^0\d{1,4}-\d{1,4}-\d{3,4}$/.test(phone) &&
    /^0[1-9]\d{8,9}$/.test(phone.replace(/-/g, ""))
    ? phone
    : null;
}

export type Listed = { name: string; address: string; phone: string };
export type Unlisted = { id: string; name: string; address: string };

/** Both lists must be from the same prefecture. Returns phones by id. */
export function matchPhones(
  facilities: Unlisted[],
  listed: Listed[]
): Map<string, string> {
  const byAddress = new Map<string, Listed[]>();
  for (const entry of listed) {
    const key = addressKey(entry.address);
    if (key) byAddress.set(key, [...(byAddress.get(key) ?? []), entry]);
  }

  const users = new Map<Listed, string[]>();
  for (const f of facilities) {
    const key = addressKey(f.address);
    const found = ((key && byAddress.get(key)) || []).filter((entry) =>
      sameFacilityName(f.name, entry.name)
    );
    if (new Set(found.map((e) => e.phone)).size !== 1) continue;
    users.set(found[0], [...(users.get(found[0]) ?? []), f.id]);
  }

  const phones = new Map<string, string>();
  for (const [entry, ids] of users) {
    // Two facilities claiming one entry: at least one of them is wrong.
    if (ids.length === 1) phones.set(ids[0], entry.phone);
  }
  return phones;
}
