"use client";

import { useState } from "react";
import Link from "next/link";
import { ExternalLink, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { transitUrl, type Profile } from "@/lib/profile";
import { leaveAt, type Trip } from "@/lib/trips";
import { useProfile } from "@/lib/use-profile";
import { upcoming, useTokyoNow, useTrips } from "@/lib/use-trips";
import { cn } from "@/lib/utils";

// Monday first, as on a Japanese or Vietnamese timetable.
const WEEK = [1, 2, 3, 4, 5, 6, 0];

function useWeekdayNames() {
  const { locale } = useLocale();
  const names = (weekday: "narrow" | "long") => {
    const format = new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "ja-JP", {
      weekday,
      timeZone: "UTC",
    });
    // 2027-01-03 is a Sunday
    return (day: number) => format.format(new Date(Date.UTC(2027, 0, 3 + day)));
  };
  return { short: names("narrow"), long: names("long") };
}

function TripForm({
  profile,
  busy,
  onSave,
}: {
  profile: Profile;
  busy: boolean;
  onSave: (trip: Omit<Trip, "id">) => Promise<boolean>;
}) {
  const { t } = useLocale();
  const names = useWeekdayNames();
  const [from, setFrom] = useState(profile.homeStation ?? "");
  const [to, setTo] = useState(profile.workStation ?? "");
  const [trainAt, setTrainAt] = useState("");
  const [walk, setWalk] = useState("10");
  const [weekdays, setWeekdays] = useState([1, 2, 3, 4, 5]);
  const [remind, setRemind] = useState(true);

  const walkMinutes = Number(walk);
  const validWalk = walk !== "" && Number.isInteger(walkMinutes) && walkMinutes >= 0 && walkMinutes <= 180;

  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        if (await onSave({ from, to, trainAt, walkMinutes, weekdays, remind })) {
          setTrainAt("");
        }
      }}
    >
      <div className="grid grid-cols-2 gap-3">
        <label className="block text-sm font-medium">
          {t.transit.from}
          <Input className="mt-1" required maxLength={40} value={from} onChange={(e) => setFrom(e.target.value)} />
        </label>
        <label className="block text-sm font-medium">
          {t.transit.to}
          <Input className="mt-1" required maxLength={40} value={to} onChange={(e) => setTo(e.target.value)} />
        </label>
        <label className="block text-sm font-medium">
          {t.transit.trainAt}
          <Input className="mt-1" type="time" required value={trainAt} onChange={(e) => setTrainAt(e.target.value)} />
        </label>
        <label className="block text-sm font-medium">
          {t.transit.walk}
          <Input
            className="mt-1"
            type="number"
            inputMode="numeric"
            min={0}
            max={180}
            required
            value={walk}
            onChange={(e) => setWalk(e.target.value)}
          />
        </label>
      </div>
      {trainAt && validWalk && (
        <p className="text-sm">{t.transit.leaveAt(leaveAt({ trainAt, walkMinutes }))}</p>
      )}
      <fieldset>
        <legend className="text-sm font-medium">{t.transit.days}</legend>
        <div className="mt-2 grid grid-cols-7 gap-1">
          {WEEK.map((day) => {
            const on = weekdays.includes(day);
            return (
              <button
                key={day}
                type="button"
                aria-pressed={on}
                aria-label={names.long(day)}
                onClick={() =>
                  setWeekdays(on ? weekdays.filter((d) => d !== day) : [...weekdays, day])
                }
                className={cn(
                  "h-11 rounded-full border text-sm",
                  on ? "border-foreground bg-foreground text-white" : "border-border"
                )}
              >
                {names.short(day)}
              </button>
            );
          })}
        </div>
      </fieldset>
      <label className="flex min-h-11 items-center gap-3 text-sm">
        <input
          type="checkbox"
          className="h-5 w-5 accent-foreground"
          checked={remind}
          onChange={(e) => setRemind(e.target.checked)}
        />
        {t.transit.remind}
      </label>
      <Button
        type="submit"
        variant="water"
        className="w-full"
        disabled={busy || !from.trim() || !to.trim() || !trainAt || !validWalk || weekdays.length === 0}
      >
        {t.transit.add}
      </Button>
    </form>
  );
}

export default function TransitPage() {
  const { t } = useLocale();
  const names = useWeekdayNames();
  const { profile, failed: profileFailed } = useProfile();
  const { trips, setTrips, failed } = useTrips();
  const now = useTokyoNow();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!profile || !trips) {
    return (
      <p className="py-12 text-center text-muted">
        {failed || profileFailed ? t.loadFailed : t.loading}
      </p>
    );
  }

  /** Every change answers with the new list. */
  async function send(method: string, path: string, body?: object) {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/trips${path}`, {
        method,
        headers: { "Content-Type": "application/json" },
        body: body && JSON.stringify(body),
      });
      if (!res.ok) {
        setError(res.status === 409 ? t.transit.full : t.saveFailed);
        return false;
      }
      setTrips(await res.json());
      return true;
    } catch {
      setError(t.saveFailed);
      return false;
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <Link href="/life" className="text-sm text-muted">
          ← {t.nav.life}
        </Link>
        <h1 className="mt-2 text-2xl font-bold">{t.transit.trips}</h1>
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
      {trips.length === 0 && <p className="text-sm text-muted">{t.transit.empty}</p>}

      <ul className="space-y-3">
        {upcoming(trips, now).map(({ trip, leave }) => (
          <li key={trip.id}>
            <Card>
              <div className="flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <h2 className="break-words text-lg font-bold">
                    {trip.trainAt} {trip.from} → {trip.to}
                  </h2>
                  <p className="text-sm">
                    {leave.minutes < 12 * 60
                      ? t.transit.leaveIn(leave.minutes)
                      : t.transit.leaveAt(leave.time)}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    {WEEK.filter((d) => trip.weekdays.includes(d)).map(names.short).join(" ")}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="shrink-0"
                  aria-label={t.me.remove(`${trip.trainAt} ${trip.from} → ${trip.to}`)}
                  disabled={busy}
                  onClick={() => send("DELETE", `/${trip.id}`)}
                >
                  <Trash2 className="h-4 w-4" aria-hidden />
                </Button>
              </div>
              <div className="mt-2 flex items-center justify-between gap-3">
                <label className="flex min-h-11 items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="h-5 w-5 accent-foreground"
                    checked={trip.remind}
                    disabled={busy}
                    onChange={() => send("PATCH", `/${trip.id}`, { remind: !trip.remind })}
                  />
                  {t.transit.remindShort}
                </label>
                <a
                  href={transitUrl(trip.from, trip.to)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium underline"
                >
                  {t.dining.map}
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                </a>
              </div>
            </Card>
          </li>
        ))}
      </ul>

      {trips.some((trip) => trip.remind) && (
        <p className="text-sm text-muted">
          {t.transit.pushNote}{" "}
          <Link href="/settings/notifications" className="underline">
            {t.transit.pushSettings}
          </Link>
        </p>
      )}

      <Card>
        <h2 className="mb-3 font-bold">{t.transit.addTitle}</h2>
        <TripForm profile={profile} busy={busy} onSave={(trip) => send("POST", "", trip)} />
      </Card>
      <p className="text-xs text-muted">{t.transit.fixedNote}</p>
    </div>
  );
}
