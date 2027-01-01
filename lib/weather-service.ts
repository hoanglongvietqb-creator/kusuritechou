import "server-only";
import type { Prefecture } from "@/lib/profile";
import { formatTokyo } from "@/lib/timezone";
import { forecastUrl, readForecast, type Weather } from "@/lib/weather";

/** Null when there is no forecast; nothing that uses it may fail because of that. */
export async function getWeather(
  prefecture: Prefecture | null,
  now = new Date()
): Promise<Weather | null> {
  if (!prefecture) return null;
  try {
    const res = await fetch(forecastUrl(prefecture), {
      next: { revalidate: 30 * 60 },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw new Error(`open-meteo ${res.status}`);
    return readForecast(
      await res.json(),
      formatTokyo(now, "yyyy-MM-dd"),
      Number(formatTokyo(now, "H"))
    );
  } catch (e) {
    console.error("weather", e);
    return null;
  }
}
