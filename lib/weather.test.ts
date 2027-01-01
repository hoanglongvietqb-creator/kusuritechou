import assert from "node:assert/strict";
import { test } from "node:test";
import { readForecast, skyOf } from "@/lib/weather";

const raw = {
  current: { temperature_2m: 2.7, weather_code: 0 },
  hourly: {
    time: ["2027-01-01T06:00", "2027-01-01T07:00", "2027-01-01T18:00"],
    precipitation_probability: [90, 20, null],
  },
  daily: { time: ["2027-01-01"], temperature_2m_max: [9.6], temperature_2m_min: [-0.4] },
};

test("rain that has already passed does not count", () => {
  assert.equal(readForecast(raw, "2027-01-01", 6)?.rain, 90);
  const w = readForecast(raw, "2027-01-01", 7);
  assert.equal(w?.rain, 20);
  assert.equal(w?.temp, 3);
  assert.equal(w?.max, 10);
  assert.ok(w?.min === 0);
  assert.equal(readForecast(raw, "2027-01-01", 20)?.rain, 0);
});

test("an old or broken answer is not shown", () => {
  assert.equal(readForecast(raw, "2027-01-02", 0), null);
  assert.equal(readForecast({ error: true }, "2027-01-01", 0), null);
});

test("weather codes", () => {
  assert.deepEqual(
    [0, 1, 2, 3, 45, 51, 61, 66, 71, 77, 80, 85, 86, 95, 99].map(skyOf),
    ["sunny", "sunny", "cloudy", "cloudy", "fog", "rain", "rain", "rain", "snow", "snow", "rain", "snow", "snow", "thunder", "thunder"]
  );
});
