"use client";

import { useEffect, useState } from "react";
import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  Snowflake,
  Sun,
  Umbrella,
  type LucideIcon,
} from "lucide-react";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { PREFECTURE_LABEL, type Prefecture } from "@/lib/profile";
import { UMBRELLA_PERCENT, type Sky, type Weather } from "@/lib/weather";

const ICON: Record<Sky, LucideIcon> = {
  sunny: Sun,
  cloudy: Cloud,
  fog: CloudFog,
  rain: CloudRain,
  snow: Snowflake,
  thunder: CloudLightning,
};

/** Shows nothing without a forecast; the page works the same. */
export function WeatherLine({ prefecture }: { prefecture: Prefecture }) {
  const { t, locale } = useLocale();
  const [weather, setWeather] = useState<Weather | null>(null);

  useEffect(() => {
    fetch("/api/weather")
      .then((r) => (r.ok ? r.json() : { weather: null }))
      .then((d) => setWeather(d.weather))
      .catch(() => {});
  }, []);

  if (!weather) return null;
  const Icon = ICON[weather.sky];
  return (
    <div className="text-sm">
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="flex items-center gap-1.5 font-medium">
          <Icon className="h-5 w-5" aria-hidden />
          {PREFECTURE_LABEL[prefecture][locale]} {t.weather.sky[weather.sky]} {weather.temp}°C
        </span>
        <span>{t.weather.range(weather.max, weather.min)}</span>
        <span>{t.weather.rain(weather.rain)}</span>
      </p>
      {weather.rain >= UMBRELLA_PERCENT && (
        <p className="mt-1 flex items-center gap-1.5 font-medium text-water-dark">
          <Umbrella className="h-4 w-4" aria-hidden />
          {t.weather.umbrella(weather.rain)}
        </p>
      )}
      <a
        href="https://open-meteo.com/"
        target="_blank"
        rel="noopener noreferrer"
        className="text-xs text-muted underline"
      >
        {t.weather.source}
      </a>
    </div>
  );
}
