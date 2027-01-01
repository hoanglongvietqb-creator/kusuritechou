import { test } from "node:test";
import assert from "node:assert/strict";
import {
  cellName,
  cellsAround,
  distanceMeters,
  findNearby,
  groupHours,
  matchesWord,
  unpackCell,
  type Facility,
} from "./hospitals";

const facility = (over: Partial<Facility> = {}): Facility => ({
  name: "テスト医院",
  kind: "clinic",
  lat: 35,
  lon: 139,
  address: "",
  website: null,
  phone: null,
  specialities: [],
  hours: [],
  ...over,
});

test("squares around a position reach over the border", () => {
  assert.equal(cellName({ lat: 35.7, lon: 139.7 }), "357_1397");
  assert.deepEqual(cellsAround({ lat: 35.65, lon: 139.75 }, 1000), ["356_1397"]);
  assert.deepEqual(cellsAround({ lat: 35.6999, lon: 139.7999 }, 1000).sort(), [
    "356_1397",
    "356_1398",
    "357_1397",
    "357_1398",
  ]);
});

test("distance between Tokyo and Yurakucho stations is about 800m", () => {
  const d = distanceMeters({ lat: 35.6812, lon: 139.7671 }, { lat: 35.675, lon: 139.763 });
  assert.ok(d > 700 && d < 900, String(d));
});

test("the search widens until enough are found, nearest first", async () => {
  const here = { lat: 35.65, lon: 139.75 };
  const all = [0.05, 0.02, 0.005].map((d) =>
    facility({ name: String(d), lat: here.lat + d, lon: here.lon })
  );
  const load = async (name: string) => all.filter((f) => cellName(f) === name);
  const found = await findNearby(here, () => true, load);
  assert.equal(found.radius, 25000);
  assert.deepEqual(found.list.map((f) => f.name), ["0.005", "0.02", "0.05"]);

  const many = Array.from({ length: 8 }, () => all[2]);
  const near = await findNearby(here, () => true, async (n) => (n === "356_1397" ? [...many, all[0]] : []));
  assert.equal(near.radius, 1000);
  assert.equal(near.list.length, 8);
});

test("words match name, address and speciality in any width", () => {
  const f = facility({ name: "ＡＢＣクリニック", specialities: ["耳鼻咽喉科"] });
  assert.ok(matchesWord(f, "abc"));
  assert.ok(matchesWord(f, " 耳鼻 "));
  assert.ok(!matchesWord(f, "眼科"));
});

test("unsafe links are dropped", () => {
  const [a, b] = unpackCell({
    specialities: ["内科"],
    hours: [["月 09:00-12:00"]],
    rows: [
      ["A", 1, 35, 139, "", "javascript:alert(1)", [0], 0, ""],
      ["B", 0, 35, 139, "", "https://example.com/", [], 0, "03-1111-1111"],
    ],
  });
  assert.equal(a.website, null);
  assert.equal(a.kind, "hospital");
  assert.deepEqual(a.specialities, ["内科"]);
  assert.equal(a.phone, null);
  assert.equal(b.phone, "03-1111-1111");
  assert.equal(b.website, "https://example.com/");
});

test("days with the same hours are grouped; closed days are left out", () => {
  const am = "09:00-12:00";
  assert.deepEqual(groupHours([am, am, "", am, am, "09:00-11:00", "", ""]), [
    "月・火 09:00-12:00",
    "木・金 09:00-12:00",
    "土 09:00-11:00",
  ]);
  assert.deepEqual(groupHours(["", "", "", "", "", "", "", ""]), []);
  assert.deepEqual(groupHours(Array(8).fill(am)), ["毎日（祝日も） 09:00-12:00"]);
  assert.deepEqual(groupHours([am, am, am, am, am, "", "", ""]), ["月〜金 09:00-12:00"]);
});
