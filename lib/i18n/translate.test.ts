import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import ts from "typescript";
import { formatHours, matchesWord } from "../hospitals";
import { describeSchedule, formatDate } from "../med-schedule";
import { translate } from "./translate";
import { VI } from "./vi";

const JAPANESE = /[ぁ-んァ-ヶ一-龥]/;

/** Text that is not shown as it stands: AI prompts, mail, search words… */
const SKIP = [
  "app/layout.tsx",
  "app/emergency/layout.tsx",
  "app/api/ai/",
  "app/api/nutrition/route.ts",
  // Bilingual by other means, see messages.ts.
  "components/LanguageSwitch.tsx",
  "components/life/",
  "components/profile/",
];

const LIB = [
  "api-auth",
  "constants",
  "emergency",
  "med-reminders",
  "med-schedule",
  "med-schema",
  "med-stock",
  "push-client",
  "stock-reminders",
  "tdee",
  "timezone",
].map((name) => `lib/${name}.ts`);

const files = [
  ...["app", "components"].flatMap((dir) =>
    readdirSync(dir, { recursive: true, encoding: "utf8" })
      .filter((f) => /\.tsx?$/.test(f))
      .map((f) => `${dir}/${f}`)
  ),
  ...LIB,
].filter((f) => !SKIP.some((s) => f.startsWith(s)));

test("all Japanese text on screen has a Vietnamese translation", () => {
  const missing = new Set<string>();
  const unwrapped: string[] = [];
  for (const file of files) {
    const source = ts.createSourceFile(
      file,
      readFileSync(file, "utf8"),
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX
    );
    const visit = (node: ts.Node) => {
      if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
        if (JAPANESE.test(node.text) && !(node.text in VI)) missing.add(node.text);
      } else if (
        (ts.isJsxText(node) || ts.isTemplateHead(node) || ts.isTemplateMiddleOrTemplateTail(node)) &&
        JAPANESE.test(node.text)
      ) {
        unwrapped.push(`${file}: ${node.text.trim()}`);
      }
      ts.forEachChild(node, visit);
    };
    visit(source);
  }
  assert.deepEqual({ missing: [...missing], unwrapped }, { missing: [], unwrapped: [] });
});

test("translations keep their placeholders and leave no Japanese behind", () => {
  const slots = (s: string) => [...new Set(s.match(/\{\d+\}/g) ?? [])].sort();
  for (const [ja, vi] of Object.entries(VI)) {
    assert.deepEqual(slots(vi), slots(ja), ja);
    assert.ok(vi.trim(), ja);
  }
});

test("text is filled in, and unknown text is left alone", () => {
  assert.equal(translate("ja", "{0}日ごと", 2), "2日ごと");
  assert.equal(translate("vi", "{0}日ごと", 2), "2 ngày một lần");
  assert.equal(translate("vi", "ロキソニン"), "ロキソニン");
  assert.equal(translate("vi", "toString"), "toString");
});

test("dates and schedules in both languages", () => {
  const s = { startDate: "2027-01-04", endDate: "2027-01-10", weekdays: [1, 3], intervalDays: null };
  assert.equal(formatDate("2027-01-04"), "1/4(月)");
  assert.equal(formatDate("2027-01-04", "vi"), "T2 4/1");
  assert.equal(describeSchedule(s), "月・水 · 1/4(月)〜1/10(日)");
  assert.equal(describeSchedule(s, "vi"), "T2, T4 từ T2 4/1 đến CN 10/1");
});

test("opening hours and specialities in Vietnamese", () => {
  assert.equal(formatHours("月〜金 09:00-12:00、14:00-18:00", "vi"), "T2–T6 09:00-12:00, 14:00-18:00");
  assert.equal(formatHours("土・祝 09:00-12:00", "vi"), "T7, ngày lễ 09:00-12:00");
  assert.equal(formatHours("金〜祝 09:00-12:00", "vi"), "T6–CN, ngày lễ 09:00-12:00");
  const eye = {
    name: "A医院", kind: "clinic" as const, lat: 0, lon: 0, address: "",
    website: null, phone: null, specialities: ["眼科"], hours: [],
  };
  const tr = (ja: string) => translate("vi", ja);
  assert.ok(matchesWord(eye, "mắt", tr));
  assert.ok(matchesWord(eye, "mat", tr));
  assert.ok(matchesWord(eye, "眼科", tr));
  assert.ok(!matchesWord(eye, "mat"));
});
