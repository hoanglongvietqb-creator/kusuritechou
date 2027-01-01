"use client";

import { useEffect, useState } from "react";
import { formatTokyo } from "@/lib/timezone";
import { nextLeave, type Trip } from "@/lib/trips";

/** Tokyo date and time, kept current while the screen is open. */
export function useTokyoNow() {
  const read = () => ({
    today: formatTokyo(new Date(), "yyyy-MM-dd"),
    time: formatTokyo(new Date(), "HH:mm"),
  });
  const [now, setNow] = useState(read);
  useEffect(() => {
    const timer = setInterval(() => setNow(read()), 15_000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

export function useTrips() {
  const [trips, setTrips] = useState<Trip[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    fetch("/api/trips")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`${r.status}`))))
      .then(setTrips)
      .catch(() => setFailed(true));
  }, []);
  return { trips, setTrips, failed };
}

/** Soonest first. */
export function upcoming(trips: Trip[], now: { today: string; time: string }) {
  return trips
    .map((trip) => ({ trip, leave: nextLeave(trip, now.today, now.time) }))
    .sort((a, b) => a.leave.minutes - b.leave.minutes);
}
