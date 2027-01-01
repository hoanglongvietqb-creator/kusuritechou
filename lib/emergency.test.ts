import { test } from "node:test";
import assert from "node:assert/strict";
import { GROUPS, telHref, URGENT } from "./emergency";

test("every number is callable and has an official source", () => {
  for (const c of [...URGENT, ...GROUPS.flatMap((g) => g.contacts)]) {
    assert.match(telHref(c.number), /^tel:(1\d\d|%23\d{4}|0\d{9})$/, c.name);
    assert.match(c.source, /^https:\/\//);
  }
});
