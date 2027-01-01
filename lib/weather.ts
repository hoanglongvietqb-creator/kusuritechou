import { z } from "zod";
import type { Prefecture } from "@/lib/profile";

/** The prefectural capitals: enough for a forecast, and says nothing about anyone. */
const POINT: Record<Prefecture, [number, number]> = {
  tokyo: [35.69, 139.69],
  kanagawa: [35.45, 139.64],
  saitama: [35.86, 139.65],
  chiba: [35.61, 140.12],
  ibaraki: [36.34, 140.45],
  tochigi: [36.57, 139.88],
  gunma: [36.39, 139.06],
};

export type Sky = "sunny" | "cloudy" | "fog" | "rain" | "snow" | "thunder";

export type Weather = {
  sky: Sky;
  temp: number;
  max: number;
  min: number;
  /** Highest chance of rain or snow from this hour to midnight, in percent. */
  rain: number;
};

/** Carry an umbrella from here on. */
export const UMBRELLA_PERCENT = 50;

export function forecastUrl(prefecture: Prefecture): string {
  const [latitude, longitude] = POINT[prefecture];
  return `https://api.open-meteo.com/v1/forecast?${new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: "temperature_2m,weather_code",
    hourly: "precipitation_probability",
    daily: "temperature_2m_max,temperature_2m_min",
    timezone: "Asia/Tokyo",
    forecast_days: "1",
  })}`;
}

/** WMO weather codes. */
export function skyOf(code: number): Sky {
  if (code <= 1) return "sunny";
  if (code <= 3) return "cloudy";
  if (code <= 48) return "fog";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
  if (code >= 95) return "thunder";
  return "rain";
}

const responseSchema = z.object({
  current: z.object({ temperature_2m: z.number(), weather_code: z.number() }),
  hourly: z.object({
    time: z.array(z.string()),
    precipitation_probability: z.array(z.number().nullable()),
  }),
  daily: z.object({
    time: z.array(z.string()),
    temperature_2m_max: z.array(z.number()),
    temperature_2m_min: z.array(z.number()),
  }),
});

/** Null when the answer is not for today, such as one cached before midnight. */
export function readForecast(raw: unknown, today: string, hour: number): Weather | null {
  const parsed = responseSchema.safeParse(raw);
  if (!parsed.success || parsed.data.daily.time[0] !== today) return null;
  const { current, hourly, daily } = parsed.data;
  return {
    sky: skyOf(current.weather_code),
    temp: Math.round(current.temperature_2m),
    max: Math.round(daily.temperature_2m_max[0]),
    min: Math.round(daily.temperature_2m_min[0]),
    rain: Math.max(
      0,
      ...hourly.precipitation_probability
        .filter((_, i) => Number(hourly.time[i]?.slice(11, 13)) >= hour)
        .map((p) => p ?? 0)
    ),
  };
}
