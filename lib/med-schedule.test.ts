import assert from "node:assert/strict";
import { test } from "node:test";
import { medSchema } from "@/lib/med-schema";
import {
  addDays,
  describeSchedule,
  isScheduledOn,
  nextScheduledDate,
  type DaySchedule,
} from "@/lib/med-schedule";
import { dueReminder, getDoseOccurrences } from "@/lib/med-slots";

const every: DaySchedule = {
  startDate: null, endDate: null, weekdays: null, intervalDays: null,
};
// 2027-01-04 is a Monday
const taken = (s: DaySchedule, from: string, days: number) =>
  Array.from({ length: days }, (_, i) => addDays(from, i)).filter((d) => isScheduledOn(s, d));

test("without day settings a medication is taken every day", () => {
  assert.equal(taken(every, "2027-01-01", 40).length, 40);
});

test("a 7-day course includes its first and last day only", () => {
  const s = { ...every, startDate: "2027-01-04", endDate: "2027-01-10" };
  const days = taken(s, "2027-01-01", 20);
  assert.deepEqual([days.length, days[0], days.at(-1)], [7, "2027-01-04", "2027-01-10"]);
});

test("weekdays", () => {
  const s = { ...every, weekdays: [1, 0] };
  assert.deepEqual(taken(s, "2027-01-04", 8), ["2027-01-04", "2027-01-10", "2027-01-11"]);
});

test("every other day stays in step across months and leap days", () => {
  const s = { ...every, startDate: "2028-02-27", intervalDays: 2 };
  assert.deepEqual(taken(s, "2028-02-25", 9), ["2028-02-27", "2028-02-29", "2028-03-02", "2028-03-04"]);
});

test("next date", () => {
  assert.equal(nextScheduledDate({ ...every, weekdays: [1] }, "2027-01-05"), "2027-01-11");
  assert.equal(nextScheduledDate({ ...every, startDate: "2027-06-01" }, "2027-01-05"), "2027-06-01");
  assert.equal(nextScheduledDate({ ...every, endDate: "2027-01-04" }, "2027-01-05"), null);
  assert.equal(
    nextScheduledDate({ ...every, startDate: "2027-01-04", intervalDays: 90 }, "2027-01-05"),
    "2027-04-04"
  );
});

test("no reminder on a day off; last night's dose is still chased", () => {
  const createdAt = new Date("2026-12-01T00:00:00+09:00");
  const due = (now: string, time: string) => {
    const at = new Date(now);
    const med = { id: "m", scheduleTimes: [time], ...every, weekdays: [1] };
    return getDoseOccurrences(med, [], at)
      .filter((d) => dueReminder(d, createdAt, at))
      .map((d) => d.date);
  };
  assert.deepEqual(due("2027-01-04T09:00:00+09:00", "08:00"), ["2027-01-04"]);
  assert.deepEqual(due("2027-01-05T09:00:00+09:00", "08:00"), []);
  assert.deepEqual(due("2027-01-05T00:30:00+09:00", "23:30"), ["2027-01-04"]);
});

test("description", () => {
  assert.equal(describeSchedule(every), "毎日");
  assert.equal(describeSchedule({ ...every, weekdays: [0, 5, 1] }), "月・金・日");
  assert.equal(
    describeSchedule({ ...every, startDate: "2027-01-04", endDate: "2027-01-10", intervalDays: 2 }),
    "2日ごと · 1/4(月)〜1/10(日)"
  );
});

test("the API rejects schedules that can never work", () => {
  const ok = (extra: object) =>
    medSchema.safeParse({
      name: "a", dosage: "1", scheduleTimes: ["08:00"], foodTiming: "any", ...extra,
    }).success;
  assert.ok(ok({}));
  assert.ok(ok({ startDate: "2027-01-04", endDate: "2027-01-04" }));
  assert.ok(!ok({ startDate: "2027-01-10", endDate: "2027-01-04" }));
  assert.ok(!ok({ startDate: "2027-02-30" }));
  assert.ok(!ok({ weekdays: [] }));
  assert.ok(!ok({ weekdays: [7] }));
  assert.ok(!ok({ intervalDays: 2 }));
  assert.ok(!ok({ startDate: "2027-01-04", intervalDays: 1 }));
  assert.ok(!ok({ startDate: "2027-01-04", intervalDays: 2, weekdays: [1] }));
  // Tuesday to Wednesday, but Mondays only
  assert.ok(!ok({ startDate: "2027-01-05", endDate: "2027-01-06", weekdays: [1] }));
});
