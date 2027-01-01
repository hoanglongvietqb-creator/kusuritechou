import assert from "node:assert/strict";
import { test } from "node:test";
import { daysLeft, reminderStage } from "./reminders";
import { cleanSnap, confirmedDate } from "./snap";

const base = { kind: "menu", title: "T", summary: "S" };

test("a date counts only when the paper says the same day", () => {
  assert.equal(confirmedDate("令和9年1月31日", "2027-01-31"), "2027-01-31");
  assert.equal(confirmedDate("令和９年１月３１日（日）まで", "2027-01-31"), "2027-01-31");
  assert.equal(confirmedDate("2027/2/5", "2027-02-05"), "2027-02-05");
  assert.equal(confirmedDate("1月10日〜1月31日", "2027-01-31"), "2027-01-31");
  assert.equal(confirmedDate("R9.1.31", "2027-01-31"), "2027-01-31");
  assert.equal(confirmedDate("令和8年1月31日", "2027-01-31"), null);
  assert.equal(confirmedDate("1月31日", "2027-01-30"), null);
  assert.equal(confirmedDate("受取後14日以内", "2027-01-15"), null);
  assert.equal(confirmedDate("2月30日", "2027-02-30"), null);
  assert.equal(confirmedDate("1月31日", ""), null);
});

test("dishes are marked from their name even if the model says nothing", () => {
  const snap = cleanSnap(
    {
      ...base,
      items: [
        { original: "チャーシュー麺", translated: "Mì", avoids: [] },
        { original: "牛乳", translated: "Sữa", avoids: [] },
        { original: "そば", translated: "Soba", avoids: ["beef", "そば", "lạ"] },
      ],
    },
    ["pork", "beef", "そば"]
  );
  assert.deepEqual(snap?.items.map((i) => i.avoids), [["pork"], [], ["beef", "そば"]]);
});

test("a partly broken answer keeps its good parts", () => {
  const snap = cleanSnap(
    {
      ...base,
      kind: "x",
      garbageKind: "toString",
      steps: ["a", 5, ""],
      deadlines: [null, { label: "L", text: "1月31日", date: "2027-01-31" }],
    },
    []
  );
  assert.equal(snap?.kind, "other");
  assert.equal(snap?.garbageKind, null);
  assert.deepEqual(snap?.steps, ["a"]);
  assert.equal(snap?.deadlines[0].date, "2027-01-31");
  assert.equal(cleanSnap({ kind: "menu" }, []), null);
  assert.equal(cleanSnap(null, []), null);
});

test("nothing on a suspicious letter is offered as something to pay", () => {
  const letter = {
    ...base,
    kind: "document",
    amount: "298,000円",
    deadlines: [{ label: "L", text: "1月31日", date: "2027-01-31" }],
  };
  assert.equal(cleanSnap(letter, [])?.amount, "298,000円");
  const snap = cleanSnap({ ...letter, suspicious: true }, []);
  assert.equal(snap?.amount, null);
  assert.deepEqual(snap?.deadlines, []);
});

test("reminding days: 3 days before, 1 day before, and the day", () => {
  const due = "2027-02-02";
  assert.equal(reminderStage(due, "2027-01-29"), null);
  assert.equal(reminderStage(due, "2027-01-30"), "2027-01-30");
  assert.equal(reminderStage(due, "2027-01-31"), "2027-01-30");
  assert.equal(reminderStage(due, "2027-02-01"), "2027-02-01");
  assert.equal(reminderStage(due, "2027-02-02"), "2027-02-02");
  assert.equal(reminderStage(due, "2027-02-03"), null);
  assert.equal(daysLeft(due, "2027-01-30"), 3);
  assert.equal(daysLeft(due, "2027-02-03"), -1);
});
