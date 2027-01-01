import assert from "node:assert/strict";
import { test } from "node:test";
import { getDoseHistory, monthDates, summarize } from "@/lib/med-history";
import { isLowStock, remainingStock, runOutDate } from "@/lib/med-stock";
import type { DoseLog } from "@/lib/med-slots";

const every = { startDate: null, endDate: null, weekdays: null, intervalDays: null };
const jst = (date: string, time: string) => new Date(`${date}T${time}:00+09:00`);
const med = (extra: object = {}) => ({
  id: "m", ...every, scheduleTimes: ["08:00"], createdAt: jst("2027-01-03", "12:00"),
  pastSchedules: [], ...extra,
});
const log = (date: string, time: string, status: "taken" | "skipped" = "taken"): DoseLog => ({
  id: `${date}${time}`, medicationId: "m", takenAt: jst(date, time),
  slotDate: date, slotTime: time, status,
});
const statuses = (m: ReturnType<typeof med>, logs: DoseLog[], now: Date) =>
  getDoseHistory(m, monthDates("2027-01"), logs, now)
    .filter((d) => d.status !== "pending")
    .map((d) => `${d.date.slice(8)} ${d.time} ${d.status}`);

test("history starts at registration and separates taken, skipped and missed", () => {
  const logs = [log("2027-01-04", "08:00"), log("2027-01-05", "08:00", "skipped")];
  assert.deepEqual(statuses(med(), logs, jst("2027-01-07", "07:00")), [
    "04 08:00 taken", "05 08:00 skipped", "06 08:00 missed",
  ]);
});

test("today's late dose is not called missed yet", () => {
  assert.deepEqual(statuses(med(), [], jst("2027-01-04", "23:00")), []);
});

test("changing the time keeps old days as they were", () => {
  const m = med({
    scheduleTimes: ["20:00"],
    pastSchedules: [
      { ...every, scheduleTimes: ["08:00"], until: jst("2027-01-06", "12:00").toISOString() },
    ],
  });
  const logs = ["04", "06"].map((d) => log(`2027-01-${d}`, "08:00"));
  assert.deepEqual(statuses(m, logs, jst("2027-01-08", "07:00")), [
    "04 08:00 taken", "05 08:00 missed", "06 08:00 taken", "06 20:00 missed", "07 20:00 missed",
  ]);
});

test("a recorded dose outside any schedule is still shown", () => {
  const logs = [log("2027-01-04", "08:00"), log("2027-01-04", "15:00")];
  assert.deepEqual(statuses(med(), logs, jst("2027-01-05", "07:00")), [
    "04 08:00 taken", "04 15:00 taken",
  ]);
});

test("summary", () => {
  const logs = [log("2027-01-04", "08:00"), log("2027-01-05", "08:00", "skipped")];
  const s = summarize(getDoseHistory(med(), monthDates("2027-01"), logs, jst("2027-01-08", "07:00")));
  assert.deepEqual(s, { taken: 1, skipped: 1, missed: 2, due: 4, percent: 25 });
  assert.equal(summarize([]).percent, null);
  assert.equal(monthDates("2028-02").length, 29);
});

test("remaining stock", () => {
  assert.equal(remainingStock({ stockCount: null, unitsPerDose: 1 }, 3), null);
  assert.equal(remainingStock({ stockCount: 14, unitsPerDose: 0.5 }, 3), 12.5);
  assert.equal(remainingStock({ stockCount: 2, unitsPerDose: 1 }, 5), 0);
});

test("run-out date", () => {
  const T = "2027-01-04"; // Monday
  const run = (left: number, open: number, extra: object = {}) =>
    runOutDate({ ...every, unitsPerDose: 1, ...extra }, left, 2, open, T);
  assert.equal(run(1, 2), T);
  assert.equal(run(2, 2), "2027-01-05");
  assert.equal(run(5, 1), "2027-01-07");
  assert.equal(run(5, 1, { unitsPerDose: 2 }), "2027-01-05");
  assert.equal(run(4, 0, { weekdays: [1] }), "2027-01-25");
  assert.equal(run(4, 0, { endDate: "2027-01-06" }), null);
  assert.ok(isLowStock("2027-01-11", T));
  assert.ok(!isLowStock("2027-01-12", T));
  assert.ok(!isLowStock(null, T));
});
