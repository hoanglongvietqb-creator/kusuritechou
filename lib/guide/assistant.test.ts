import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { guideIds, guideIndex, openGuide } from "./assistant";
import { guideLinks, splitGuideLinks } from "./links";

const vi = { locale: "vi", prefecture: "saitama", city: "川口市" } as const;
const ja = { ...vi, locale: "ja" } as const;
const GUIDE_IDS = guideIds(vi);

test("the assistant can open every page, in the person's language", () => {
  assert.equal(new Set(GUIDE_IDS).size, GUIDE_IDS.length);
  for (const id of GUIDE_IDS) {
    for (const reader of [vi, ja]) {
      assert.ok(guideIndex(reader).includes(`- ${id}: `));
      assert.ok(openGuide([id], reader)[0].text.length > 100, id);
    }
  }
  assert.match(openGuide(["residence-card"], vi)[0].text, /0570-013904/);
  assert.match(openGuide(["todo/move"], vi)[0].text, /14 ngày/);
});

test("the city page is the person's own, and missing without one", () => {
  assert.match(openGuide(["city"], vi)[0].text, /048-227-7607/);
  assert.match(openGuide(["city"], { ...vi, prefecture: "kanagawa", city: "横浜市" })[0].text, /045-222-1209/);
  assert.ok(!guideIds({ ...vi, city: null }).includes("city"));
  assert.deepEqual(splitGuideLinks(`x${guideLinks(openGuide(["city"], vi))}`), {
    text: "x",
    links: [{ title: "Thành phố Kawaguchi", href: "/life/city" }],
  });
});

test("unknown pages are left out and only a few are opened", () => {
  assert.deepEqual(openGuide(["nope", 5], vi), []);
  assert.deepEqual(openGuide(undefined, vi), []);
  assert.equal(openGuide(GUIDE_IDS, vi).length, 3);
});

test("links come off an answer as they went on, and lead only into the guide", () => {
  const list = openGuide(["address", "todo/move"], vi);
  const { text, links } = splitGuideLinks(`Trong 14 ngày.${guideLinks(list)}`);
  assert.equal(text, "Trong 14 ngày.");
  assert.deepEqual(links.map((l) => l.href), ["/life/guide/address", "/life/guide/todo/move"]);
  assert.equal(splitGuideLinks("[x](https://example.com)").links.length, 0);
  assert.ok(existsSync("app/(app)/life/guide/todo/[id]/page.tsx"));
});
