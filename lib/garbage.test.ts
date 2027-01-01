import assert from "node:assert/strict";
import { test } from "node:test";
import { garbageLabel, garbageSchema, isCollected, nextCollections } from "@/lib/garbage";

test("weekly and nth-weekday collections", () => {
  const weekly = { weekdays: [1, 4], weeks: [] };
  assert.ok(isCollected(weekly, "2027-01-04")); // Monday
  assert.ok(isCollected(weekly, "2027-01-07"));
  assert.ok(!isCollected(weekly, "2027-01-05"));
  // 2nd and 4th Wednesday: the 13th and 27th, though the 6th is in the second calendar row
  const nth = { weekdays: [3], weeks: [2, 4] };
  const days = Array.from({ length: 31 }, (_, i) => `2027-01-${String(i + 1).padStart(2, "0")}`);
  assert.deepEqual(days.filter((d) => isCollected(nth, d)), ["2027-01-13", "2027-01-27"]);
});

test("the coming days, across the end of a month", () => {
  const list = [
    { kind: "burnable", weekdays: [1], weeks: [] },
    { kind: "paper", weekdays: [1], weeks: [1] },
  ];
  const next = nextCollections(list, "2027-01-31"); // Sunday
  assert.deepEqual(next.map((d) => [d.date, d.ahead, d.items.map((i) => i.kind)]), [
    ["2027-02-01", 1, ["burnable", "paper"]],
  ]);
});

test("input is checked, own names are kept", () => {
  const base = { kind: "burnable", weekdays: [1], weeks: [], remind: true };
  const ok = (extra: object) => garbageSchema.safeParse({ ...base, ...extra }).success;
  assert.ok(ok({}));
  assert.ok(!ok({ weekdays: [] }));
  assert.ok(!ok({ weekdays: [7] }));
  assert.ok(!ok({ weeks: [0] }));
  assert.ok(!ok({ kind: " " }));
  assert.equal(garbageLabel("burnable", "vi"), "Rác cháy được");
  assert.equal(garbageLabel("草木", "vi"), "草木");
  assert.equal(garbageLabel("toString", "vi"), "toString");
});
