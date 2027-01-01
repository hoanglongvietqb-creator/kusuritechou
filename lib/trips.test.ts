import assert from "node:assert/strict";
import { test } from "node:test";
import { leaveAt, nextLeave, tripSchema } from "@/lib/trips";

const workdays = { trainAt: "07:42", walkMinutes: 12, weekdays: [1, 2, 3, 4, 5] };

test("time to leave, also across midnight", () => {
  assert.equal(leaveAt(workdays), "07:30");
  assert.equal(leaveAt({ trainAt: "00:10", walkMinutes: 15 }), "23:55");
});

test("the next time to leave", () => {
  // 2027-01-01 is a Friday
  const next = (today: string, now: string, trip = workdays) => nextLeave(trip, today, now);
  assert.deepEqual(next("2027-01-01", "07:00"), { date: "2027-01-01", time: "07:30", minutes: 30 });
  assert.equal(next("2027-01-01", "07:30").minutes, 0);
  assert.deepEqual(next("2027-01-01", "07:31"), {
    date: "2027-01-04",
    time: "07:30",
    minutes: 3 * 1440 - 1,
  });
  const early = { trainAt: "00:10", walkMinutes: 5, weekdays: [6] };
  assert.equal(next("2027-01-01", "23:58", early).minutes, 7);
  // only today's weekday, and already gone: a full week
  const friday = { ...workdays, weekdays: [5] };
  assert.equal(next("2027-01-01", "08:00", friday).date, "2027-01-08");
});

test("trips are checked", () => {
  const ok = (extra: object) =>
    tripSchema.safeParse({ from: "川口", to: "新宿", remind: true, ...workdays, ...extra }).success;
  assert.ok(ok({}));
  assert.ok(!ok({ weekdays: [] }));
  assert.ok(!ok({ weekdays: [7] }));
  assert.ok(!ok({ trainAt: "7:42" }));
  assert.ok(!ok({ walkMinutes: -1 }));
  assert.ok(!ok({ from: " " }));
});
