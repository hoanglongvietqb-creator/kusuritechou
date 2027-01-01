"use client";

import { useEffect, useState } from "react";
import type { Messages } from "@/lib/i18n/messages";
import type { DayPeriod } from "@/lib/timezone";

export type TimelineItem = {
  type: string;
  time: string;
  title: string;
  subtitle?: string;
  status: "done" | "skipped" | "pending" | "overdue";
  medicationId?: string;
};

export type DashboardData = {
  date: string;
  summary: {
    totalWater: number;
    goalMl: number;
    totalCalories: number;
    medCount: number;
  };
  timeline: { period: DayPeriod; label: string; items: TimelineItem[] }[];
};

export function useDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/dashboard");
        if (!res.ok) throw new Error();
        setData(await res.json());
        setFailed(false);
      } catch {
        setFailed(true);
      }
    }
    load();
    // An installed app can stay open overnight; refresh when it comes back.
    const onVisible = () => {
      if (document.visibilityState === "visible") load();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, []);

  return { data, failed };
}

export const todaysDoses = (data: DashboardData) =>
  data.timeline.flatMap((b) => b.items).filter((i) => i.type === "medication");

export function medHeadline(
  doses: TimelineItem[],
  medCount: number,
  t: Messages["health"]
) {
  const late = doses.filter((d) => d.status === "overdue");
  if (late.length > 0) return t.late(late.length);
  const next = doses.find((d) => d.status === "pending");
  if (next) return t.next(next.time, next.title);
  if (doses.length > 0) return t.allDone;
  return medCount > 0 ? t.noneToday : t.register;
}
