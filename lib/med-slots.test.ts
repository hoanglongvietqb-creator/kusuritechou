import assert from "node:assert/strict";
import { test } from "node:test";
import {
  dueReminder,
  getDoseOccurrences,
  getVisibleDoses,
  normalizeScheduleTimes,
  normalizeTime,
  overduePushBucket,
  type DoseLog,
} from "@/lib/med-slots";

const D = "2027-01-10";
const jst = (time: string, date = D) => new Date(`${date}T${time}:00+09:00`);
const med = (...scheduleTimes: string[]) => ({
  id: "m",
  scheduleTimes,
  startDate: null,
  endDate: null,
  weekdays: null,
  intervalDays: null,
  createdAt: jst("00:00", "2026-12-01"),
});
const log = (takenAt: Date, slotTime: string | null = null, slotDate = D): DoseLog => ({
  id: `l-${takenAt.toISOString()}`,
  medicationId: "m",
  takenAt,
  slotTime,
  slotDate: slotTime ? slotDate : null,
  status: "taken",
});
const today = (m: ReturnType<typeof med>, logs: DoseLog[], now: Date) =>
  getDoseOccurrences(m, logs, now).filter((d) => d.date === D);
const due = (m: ReturnType<typeof med>, logs: DoseLog[], now: Date) =>
  getDoseOccurrences(m, logs, now)
    .map((d) => [d.date, d.time, dueReminder(d, m.createdAt, now)])
    .filter((r) => r[2]);

test("taking the morning dose leaves the evening dose open", () => {
  const d = today(med("08:00", "20:00"), [log(jst("08:01"), "08:00")], jst("12:00"));
  assert.deepEqual(d.map((x) => !!x.takenAt), [true, false]);
});

test("a dose logged early or very late is taken and not reminded again", () => {
  for (const t of ["07:56", "09:31", "15:00"]) {
    assert.deepEqual(due(med("08:00"), [log(jst(t), "08:00")], jst("16:00")), []);
  }
});

test("an untaken dose is reminded before and after its time", () => {
  assert.deepEqual(due(med("08:00"), [], jst("07:55")), [[D, "08:00", "pre_dose"]]);
  assert.deepEqual(due(med("08:00"), [], jst("08:05")), []);
  assert.deepEqual(due(med("08:00"), [], jst("08:15")), [[D, "08:00", "overdue_hourly"]]);
});

test("reminders work across midnight", () => {
  assert.deepEqual(due(med("00:02"), [], jst("23:57", "2027-01-09")).at(-1), [
    D, "00:02", "pre_dose",
  ]);
  assert.deepEqual(due(med("23:50"), [], jst("00:10")), [
    ["2027-01-09", "23:50", "overdue_hourly"],
  ]);
  assert.deepEqual(due(med("08:00"), [], jst("00:10")), []);
});

test("after midnight, last night's dose is offered separately from tonight's", () => {
  const now = jst("00:10");
  const m = med("23:30");
  assert.deepEqual(
    getVisibleDoses(getDoseOccurrences(m, [], now), m.createdAt, now).map((d) => d.date),
    ["2027-01-09", D]
  );
  const logs = [log(now, "23:30", "2027-01-09")];
  assert.equal(today(m, logs, now)[0].takenAt, null);
});

test("slots earlier than registration are not chased", () => {
  const m = { ...med("08:00"), createdAt: jst("15:00") };
  assert.deepEqual(due(m, [], jst("16:00")), []);
});

test("old logs without a slot match one nearby dose only", () => {
  const d = today(med("08:00", "09:00", "20:00"), [log(jst("07:56"))], jst("12:00"));
  assert.deepEqual(d.map((x) => !!x.takenAt), [true, false, false]);
});

test("a log for a removed slot does not hide a distant dose", () => {
  const d = today(med("08:00", "20:00"), [log(jst("12:00"), "12:00")], jst("21:00"));
  assert.deepEqual(d.map((x) => !!x.takenAt), [false, false]);
});

test("times are normalized and bad ones rejected", () => {
  assert.equal(normalizeTime("8:00"), "08:00");
  assert.equal(normalizeTime("０８：３０"), "08:30");
  for (const bad of ["25:00", "12:60", "abc", "", "8"]) assert.equal(normalizeTime(bad), null);
  assert.deepEqual(normalizeScheduleTimes(["20:00", "8:00、20:00"]), {
    times: ["08:00", "20:00"], invalid: [],
  });
  assert.deepEqual(normalizeScheduleTimes(["abc", "08:00"]), {
    times: ["08:00"], invalid: ["abc"],
  });
});

test("overdue pushes repeat every 15 minutes, then hourly", () => {
  const sentAt: number[] = [];
  let last = "";
  for (let late = 15; late <= 240; late += 5) {
    const now = new Date(jst("08:00").getTime() + late * 60_000);
    const bucket = overduePushBucket(today(med("08:00"), [], now)[0], now);
    if (bucket !== last) sentAt.push(late);
    last = bucket;
  }
  assert.deepEqual(sentAt, [15, 30, 45, 60, 75, 135, 195]);
});

const snooze = (until: Date, slotTime = "08:00", slotDate = D) => [
  { medicationId: "m", slotDate, slotTime, until },
];
const dueWith = (m: ReturnType<typeof med>, snoozes: ReturnType<typeof snooze>, now: Date) =>
  getDoseOccurrences(m, [], now, snoozes)
    .map((d) => [d.date, dueReminder(d, m.createdAt, now)])
    .filter((r) => r[1]);

test("a skipped dose stops reminders but is not taken", () => {
  const logs = [{ ...log(jst("08:20"), "08:00"), status: "skipped" as const }];
  const [dose] = today(med("08:00"), logs, jst("09:00"));
  assert.equal(dose.status, "skipped");
  assert.equal(dose.takenAt, null);
  assert.deepEqual(due(med("08:00"), logs, jst("09:00")), []);
});

test("a skip for a rescheduled slot does not silence the new one", () => {
  const logs = [{ ...log(jst("08:20"), "08:00"), status: "skipped" as const }];
  assert.deepEqual(due(med("09:00"), logs, jst("09:20")), [[D, "09:00", "overdue_hourly"]]);
});

test("a snoozed dose is quiet until the chosen time, then repeats", () => {
  const s = snooze(jst("08:50"));
  assert.deepEqual(dueWith(med("08:00"), s, jst("08:45")), []);
  assert.deepEqual(dueWith(med("08:00"), s, jst("08:50")), [[D, "overdue_hourly"]]);
  const sentAt: number[] = [];
  let last = "";
  for (let m = 0; m <= 180; m += 5) {
    const now = new Date(jst("08:50").getTime() + m * 60_000);
    const [dose] = getDoseOccurrences(med("08:00"), [], now, s).filter((d) => d.date === D);
    const bucket = overduePushBucket(dose, now);
    if (bucket !== last) sentAt.push(m);
    last = bucket;
  }
  assert.deepEqual(sentAt, [0, 15, 30, 45, 60, 120, 180]);
});

test("snoozing the early reminder fires shortly after the dose time", () => {
  const s = snooze(jst("08:05"));
  assert.deepEqual(dueWith(med("08:00"), s, jst("08:00")), []);
  assert.deepEqual(dueWith(med("08:00"), s, jst("08:05")), [[D, "overdue_hourly"]]);
});

test("a snooze across midnight still fires and can be logged, then ends", () => {
  const m = med("08:00");
  const s = snooze(jst("00:40"), "08:00", "2027-01-09");
  const visible = (now: Date) =>
    getVisibleDoses(getDoseOccurrences(m, [], now, s), m.createdAt, now).map((d) => d.date);
  assert.deepEqual(dueWith(m, s, jst("00:40")), [["2027-01-09", "overdue_hourly"]]);
  assert.deepEqual(visible(jst("00:40")), ["2027-01-09", D]);
  assert.deepEqual(dueWith(m, s, jst("02:00")), []);
  assert.deepEqual(visible(jst("02:00")), [D]);
});
