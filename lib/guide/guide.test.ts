import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { ARTICLES } from "@/lib/guide/articles";
import { plain, searchArticles } from "@/lib/guide/search";
import { SITUATIONS, TODO_IDS } from "@/lib/guide/situations";
import { TOPICS } from "@/lib/guide/types";

const ids = new Set(ARTICLES.map((a) => a.id));
const find = (q: string) => searchArticles(ARTICLES, q).map((a) => a.id);

test("ids are used once and every link leads to an article", () => {
  assert.equal(ids.size, ARTICLES.length);
  const todos = SITUATIONS.flatMap((s) => s.todos);
  assert.equal(TODO_IDS.size, todos.length);
  for (const todo of todos) assert.ok(!todo.article || ids.has(todo.article), todo.id);
  for (const topic of TOPICS) assert.ok(ARTICLES.some((a) => a.topic === topic), topic);
});

test("every article names an https source and has both languages", () => {
  for (const a of ARTICLES) {
    assert.ok(a.sources.length > 0, a.id);
    for (const s of [...a.sources, ...(a.more ?? [])]) assert.match(s.url, /^https:\/\//);
  }
  const check = (value: unknown): void => {
    if (!value || typeof value !== "object") return;
    if ("vi" in value && "ja" in value) {
      const { vi, ja } = value as { vi: string; ja: string };
      assert.ok(vi.trim() && ja.trim());
      assert.match(ja, /[ぁ-んァ-ヶ一-龠]|Safety/, ja);
      assert.doesNotMatch(ja, /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệịỉĩọỏốồổỗộớờởỡợụủũứừửữựỳỵỷỹ]/i, ja);
      return;
    }
    Object.values(value).forEach(check);
  };
  check(ARTICLES);
  check(SITUATIONS);
});

test("both languages give the same numbers", () => {
  // "5 triệu" and "500万" are written differently on purpose.
  const big = (s: string) =>
    (s.match(/\d{1,3}(?:[.,]\d{3})+/g) ?? []).map((n) => n.replace(/[.,]/g, "")).sort();
  for (const a of ARTICLES)
    for (const p of a.sections.flatMap((s) => s.points)) {
      const vi = big(p.vi);
      const ja = big(p.ja.replace(/(\d+)万円/g, (_, n) => `${Number(n).toLocaleString("en")},000円`.replace(/,000円$/, "0,000円")));
      for (const n of vi) assert.ok(ja.includes(n), `${a.id}: ${n} is missing in "${p.ja}"`);
    }
});

test("search works without marks, across languages, titles first", () => {
  assert.equal(plain("Địa chỉ"), "dia chi");
  assert.notEqual(plain("が"), plain("か"));
  assert.ok(find("luong huu").includes("pension"));
  assert.equal(find("dong dat")[0], "earthquake");
  assert.ok(find("転出届").includes("address"));
  assert.deepEqual(find("zzzz"), []);
  assert.equal(find("  ").length, ARTICLES.length);
});

test("the table is made on deploy", () => {
  assert.match(readFileSync("scripts/tables.sql", "utf8"), /EXISTS guide_checks/);
});
