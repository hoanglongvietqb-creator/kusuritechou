import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanDatabaseUrl, queryProblem, urlProblem } from "./db/url";

const URL_OK = "postgresql://u:p@ep-x.neon.tech/neondb?sslmode=require";

test("a pasted address is cleaned", () => {
  for (const raw of [
    URL_OK,
    ` ${URL_OK}\n`,
    `"${URL_OK}"`,
    `psql '${URL_OK}'`,
    `DATABASE_URL="${URL_OK}"`,
  ]) {
    assert.equal(cleanDatabaseUrl(raw), URL_OK);
  }
  assert.equal(cleanDatabaseUrl(undefined), "");
});

test("problems are named without giving the address away", () => {
  assert.equal(urlProblem(URL_OK), null);
  assert.equal(urlProblem(""), "url_missing");
  assert.equal(urlProblem("neondb"), "url_invalid");
  assert.equal(urlProblem("https://console.neon.tech/x"), "url_invalid");
  assert.equal(urlProblem("postgresql://u:****@ep-x.neon.tech/d"), "url_password_hidden");
  assert.equal(urlProblem("postgresql://u:p@localhost:5432/d"), "url_localhost");
  const wrapped = new Error("x", { cause: Object.assign(new Error("y"), { code: "28P01" }) });
  assert.equal(queryProblem(wrapped), "login_refused");
  assert.equal(queryProblem(new Error("z")), "other");
});
