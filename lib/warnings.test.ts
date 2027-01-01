import assert from "node:assert/strict";
import { test } from "node:test";
import CITIES from "@/lib/kanto-cities.json";
import type { Prefecture } from "@/lib/profile";
import { levelOf, warningLabel } from "@/lib/warning-labels";
import { findCity, readWarnings } from "@/lib/warnings";

const names = (p: Prefecture, typed: string) => findCity(p, typed).map((c) => c.ja);

test("a typed city is matched only when it is certain", () => {
  for (const typed of ["川口市", "川口", "Kawaguchi", "kawaguchi-shi", "埼玉県川口市", "TP Kawaguchi", "thành phố Kawaguchi"]) {
    assert.deepEqual(names("saitama", typed), ["川口市"], typed);
  }
  assert.deepEqual(names("tokyo", "Quận Shinjuku"), ["新宿区"]);
  assert.deepEqual(names("tokyo", "Ōta"), ["大田区"]);
  assert.deepEqual(names("saitama", "さいたま市大宮区"), ["さいたま市"]);
  // two forecast areas
  assert.equal(findCity("kanagawa", "横浜市港北区").length, 2);
  assert.equal(findCity("kanagawa", "Yokohama").length, 2);
  // 三郷市 or 美里町; 豊島区 or the island 利島村
  assert.deepEqual(names("saitama", "Misato"), []);
  assert.deepEqual(names("saitama", "Misato-shi"), ["三郷市"]);
  assert.deepEqual(names("tokyo", "Toshima"), []);
  assert.deepEqual(names("tokyo", "Toshima-ku"), ["豊島区"]);
  assert.deepEqual(names("tokyo", "川口市"), []);
  assert.deepEqual(names("tokyo", ""), []);
  // every Japanese name finds itself
  const prefectures = { "08": "ibaraki", "09": "tochigi", "10": "gunma", "11": "saitama", "12": "chiba", "13": "tokyo", "14": "kanagawa" } as const;
  for (const [code, , ja] of CITIES as string[][]) {
    const found = findCity(prefectures[code.slice(0, 2) as keyof typeof prefectures], ja);
    assert.ok(found.some((c) => c.code === code), ja);
  }
});

const report = (
  cities: Record<string, { code?: string; status: string }[]>,
  regions: typeof cities = {},
  controlDatetime = "2027-01-01T12:00:00Z"
) => {
  const items = (o: typeof cities) =>
    Object.entries(o).map(([areaCode, kinds]) => ({ areaCode, kinds }));
  return { controlDatetime, warning: { class10Items: items(regions), class20Items: items(cities) } };
};
const now = new Date("2027-01-01T13:00:00Z");
const none = [{ status: "発表警報・注意報はなし" }];

test("warnings of one city, most serious first", () => {
  const raw = [
    report({ "1120300": [{ code: "15", status: "継続" }, { code: "14", status: "解除" }] }),
    report({ "1120300": [{ code: "43", status: "発表" }] }),
    report({ "1120300": none }),
  ];
  assert.deepEqual(readWarnings(raw, "saitama", "川口市", now), {
    city: "川口市",
    areas: [{ region: null, codes: ["43", "15"] }],
  });
});

test("regions when the city is not known, without the far islands", () => {
  const raw = [report({}, { "130010": none, "130030": [{ code: "07", status: "発表" }] })];
  const got = readWarnings(raw, "tokyo", null, now);
  assert.equal(got?.city, null);
  assert.deepEqual(got?.areas.map((a) => [a.region?.ja, a.codes]), [["東京地方", []]]);
});

test("old, broken or incomplete data is not 'no warnings'", () => {
  const good = report({ "1120300": none });
  assert.ok(readWarnings([good], "saitama", "川口", now));
  assert.equal(readWarnings([report({ "1120300": none }, {}, "2026-05-28T01:16:00Z")], "saitama", "川口", now), null);
  assert.equal(readWarnings([report({ "1120100": none })], "saitama", "川口", now), null);
  assert.equal(readWarnings([], "saitama", "川口", now), null);
  assert.equal(readWarnings({ error: 1 }, "saitama", "川口", now), null);
});

test("labels, and a kind that is not known yet", () => {
  assert.equal(warningLabel("03", "ja"), "大雨警報");
  assert.equal(warningLabel("49", "vi"), "Cảnh báo nguy hiểm: sạt lở đất (土砂災害危険警報)");
  assert.equal(warningLabel("15", "ja"), "強風注意報");
  assert.equal(levelOf("99"), 0);
  const raw = [report({ "1120300": [{ code: "15", status: "発表" }, { code: "99", status: "発表" }] })];
  assert.deepEqual(readWarnings(raw, "saitama", "川口", now)?.areas[0].codes, ["99", "15"]);
});
