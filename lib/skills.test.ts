import assert from "node:assert/strict";
import { test } from "node:test";
import { skillProgress } from "@/lib/skills";

const on = (...days: string[]) => days.map((day) => ({ skill: "jlpt", day }));

test("a streak runs to today or yesterday, across months", () => {
  const streak = (days: string[]) => skillProgress(on(...days), "2027-03-02").streak;
  assert.equal(streak([]), 0);
  assert.equal(streak(["2027-03-02"]), 1);
  assert.equal(streak(["2027-03-01", "2027-02-28"]), 2);
  assert.equal(streak(["2027-03-02", "2027-03-01", "2027-02-28", "2027-02-26"]), 3);
  assert.equal(streak(["2027-02-28"]), 0);
});

test("two skills on one day count once; today lists both", () => {
  const p = skillProgress(
    [...on("2027-01-01"), { skill: "it", day: "2027-01-01" }],
    "2027-01-01"
  );
  assert.equal(p.streak, 1);
  assert.deepEqual(p.doneToday, ["jlpt", "it"]);
  assert.equal(p.week.length, 7);
  assert.deepEqual(p.week[0], { day: "2026-12-26", done: false });
  assert.deepEqual(p.week[6], { day: "2027-01-01", done: true });
});
