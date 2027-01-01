import assert from "node:assert/strict";
import { test } from "node:test";
import { cityText } from "@/lib/city/assistant";
import { CITY_GUIDES } from "@/lib/city/cities";
import { fromMonth } from "@/lib/city/events";
import { guideOf } from "@/lib/city/find";

test("each city is found from what people type", () => {
  const of = (prefecture: "tokyo" | "saitama" | "kanagawa", city: string | null) =>
    guideOf({ prefecture, city })?.id ?? null;
  for (const c of CITY_GUIDES) assert.equal(guideOf({ prefecture: c.prefecture, city: c.ja })?.id, c.id);
  assert.equal(of("saitama", "Kawaguchi"), "kawaguchi");
  assert.equal(of("tokyo", "quận Edogawa"), "edogawa");
  assert.equal(of("kanagawa", "横浜市港北区"), "yokohama");
  // Same words, other prefecture or no page yet.
  assert.equal(of("tokyo", "Kawaguchi"), null);
  assert.equal(of("saitama", "Warabi"), null);
  assert.equal(of("saitama", null), null);
  assert.equal(guideOf({ prefecture: null, city: "川口市" }), null);
});

test("every page is complete in both languages", () => {
  assert.equal(new Set(CITY_GUIDES.map((c) => c.id)).size, CITY_GUIDES.length);
  const check = (value: unknown, where: string): void => {
    if (!value || typeof value !== "object") return;
    if ("vi" in value && "ja" in value) {
      const { vi, ja } = value as { vi: string; ja: string };
      assert.ok(vi.trim() && ja.trim(), where);
      assert.doesNotMatch(ja, /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệịỉĩọỏốồổỗộớờởỡợụủũứừửữựỳỵỷỹ]/i, ja);
      return;
    }
    for (const v of Object.values(value)) check(v, where);
  };
  for (const c of CITY_GUIDES) {
    check(c, c.id);
    assert.ok(c.help.length && c.links.length >= 4 && c.events.length && c.sources.length, c.id);
    for (const h of c.help) assert.match(h.number, /^0\d{1,3}-\d{2,4}-\d{4}$/, h.number);
    for (const l of [...c.links, ...c.sources, ...c.events]) assert.match(l.url, /^https:\/\//);
    for (const e of c.events) assert.ok(e.month >= 1 && e.month <= 12);
  }
});

test("times and phone numbers are the same in both languages", () => {
  const numbers = (s: string) => (s.match(/\d{1,2}:\d{2}|0\d{1,3}-\d{2,4}-\d{4}/g) ?? []).sort();
  for (const c of CITY_GUIDES)
    for (const t of [...c.tips, ...c.help.map((h) => h.hours)])
      assert.deepEqual(numbers(t.vi), numbers(t.ja), t.vi);
});

test("the next events come first", () => {
  const e = (month: number) => ({ month, name: { vi: "", ja: "" }, note: { vi: "", ja: "" }, url: "" });
  assert.deepEqual(fromMonth([e(2), e(7), e(11)], 8).map((x) => x.month), [11, 2, 7]);
  assert.deepEqual(fromMonth([e(2), e(7)], 7).map((x) => x.month), [7, 2]);
});

test("the assistant gets the page in the reader's language", () => {
  const vi = cityText({ prefecture: "saitama", city: "Kawaguchi" }, "vi");
  assert.ok(vi?.includes("048-227-7607") && vi.includes("Tháng 9"));
  assert.ok(cityText({ prefecture: "saitama", city: "Kawaguchi" }, "ja")?.includes("9月"));
  assert.equal(cityText({ prefecture: "saitama", city: "Warabi" }, "vi"), null);
});
