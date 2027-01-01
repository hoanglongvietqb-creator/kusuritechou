import assert from "node:assert/strict";
import { test } from "node:test";
import {
  cleanDraft,
  EMPTY_PROFILE,
  MAX_NOTES,
  mergeLearned,
  minutesUntil,
  profilePatchSchema,
  stationName,
  suggestModules,
  tagLabel,
  transitUrl,
} from "@/lib/profile";

test("model output keeps only the valid fields", () => {
  assert.deepEqual(
    cleanDraft({
      prefecture: "osaka", // outside Kanto
      city: " 川口市 ",
      homeStation: "",
      workStation: 5,
      leaveHomeAt: "8:00",
      likes: ["ramen", "ramen"],
      avoids: [],
      modules: ["health"],
      notes: ["x"],
    }),
    { city: "川口市", likes: ["ramen"] }
  );
  assert.deepEqual(cleanDraft(null), {});
  assert.deepEqual(cleanDraft("text"), {});
});

test("what the assistant learns is added, never removed", () => {
  const profile = { ...EMPTY_PROFILE, likes: ["sushi"], notes: ["a"], city: "川口市" };
  assert.deepEqual(mergeLearned(profile, { likes: ["ramen"], city: null, note: "b" }), {
    likes: ["sushi", "ramen"],
    notes: ["a", "b"],
  });
  assert.deepEqual(mergeLearned(profile, { note: " " }), {});
  assert.deepEqual(mergeLearned(profile, null), {});
  const full = { ...EMPTY_PROFILE, notes: Array.from({ length: MAX_NOTES }, (_, i) => `${i}`) };
  const notes = mergeLearned(full, { note: "new" }).notes!;
  assert.equal(notes.length, MAX_NOTES);
  assert.equal(notes.at(-1), "new");
  assert.equal(notes[0], "1");
});

test("first home cards follow the answers", () => {
  assert.deepEqual(suggestModules(EMPTY_PROFILE), ["dining", "area", "health"]);
  assert.deepEqual(
    suggestModules({ homeStation: "川口", workStation: "新宿", skills: ["jlpt"] }),
    ["transit", "dining", "skills", "area", "health"]
  );
});

test("profile edits are checked", () => {
  const ok = (v: object) => profilePatchSchema.safeParse(v).success;
  assert.ok(ok({ leaveHomeAt: "07:45", city: null }));
  assert.ok(!ok({ leaveHomeAt: "24:00" }));
  assert.ok(!ok({ locale: "en" }));
  assert.ok(!ok({ modules: ["admin"] }));
  assert.ok(!ok({ notes: ["x".repeat(201)] }));
  assert.equal(profilePatchSchema.parse({ city: "  " }).city, null);
});

test("labels, stations and times", () => {
  assert.equal(tagLabel("likes", "yakiniku", "vi"), "Thịt nướng");
  assert.equal(tagLabel("likes", "phở", "ja"), "phở");
  assert.equal(tagLabel("likes", "toString", "ja"), "toString");
  assert.equal(stationName("新宿"), "新宿駅");
  assert.equal(stationName("新宿駅"), "新宿駅");
  const url = new URL(transitUrl("川口", "A&B"));
  assert.equal(url.searchParams.get("destination"), "A&B駅");
  assert.equal(url.searchParams.get("travelmode"), "transit");
  assert.equal(minutesUntil("07:30", "08:05"), 35);
  assert.equal(minutesUntil("08:05", "08:05"), 0);
  assert.equal(minutesUntil("09:00", "08:05"), null);
});
