import type { PastSchedule } from "@/lib/db/schema";
import { addDays, isScheduledOn, type DaySchedule } from "@/lib/med-schedule";
import {
  isPastLogging,
  matchLogs,
  normalizeScheduleTimes,
  type DoseLog,
  type DoseOccurrence,
} from "@/lib/med-slots";
import { formatTokyo } from "@/lib/timezone";

export type HistoryDose = {
  medicationId: string;
  date: string;
  time: string;
  status: "taken" | "skipped" | "missed" | "pending";
  takenAt: string | null;
};

type HistoryMed = DaySchedule & {
  id: string;
  scheduleTimes: string[];
  createdAt: Date;
  pastSchedules: PastSchedule[];
};

export function monthDates(month: string): string[] {
  const dates: string[] = [];
  for (let d = `${month}-01`; d.startsWith(month); d = addDays(d, 1)) {
    dates.push(d);
  }
  return dates;
}

/**
 * Every dose of `med` on `dates`. Each day is judged by the schedule that
 * applied then, so changing a schedule does not turn old days into misses.
 */
export function getDoseHistory(
  med: HistoryMed,
  dates: string[],
  logs: DoseLog[],
  now: Date
): HistoryDose[] {
  const versions = [
    ...med.pastSchedules.map((s) => ({ ...s, until: new Date(s.until) })),
    { ...med, until: null },
  ];
  let from = med.createdAt;
  const doses: DoseOccurrence[] = [];
  for (const version of versions) {
    const { times } = normalizeScheduleTimes(version.scheduleTimes);
    for (const date of dates) {
      if (!isScheduledOn(version, date)) continue;
      for (const time of times) {
        const at = new Date(`${date}T${time}:00+09:00`);
        if (at < from || (version.until && at >= version.until)) continue;
        doses.push({
          date,
          time,
          at,
          status: "open",
          takenAt: null,
          logId: null,
          snoozedUntil: null,
        });
      }
    }
    if (version.until) from = version.until;
  }

  const extra = matchLogs(doses, med.id, logs);
  const history: HistoryDose[] = doses.map((d) => ({
    medicationId: med.id,
    date: d.date,
    time: d.time,
    status:
      d.status !== "open"
        ? d.status
        : isPastLogging(d, now)
          ? "missed"
          : "pending",
    takenAt: d.takenAt?.toISOString() ?? null,
  }));

  // Recorded doses that match no schedule still happened.
  for (const log of extra) {
    const date = log.slotDate ?? formatTokyo(log.takenAt, "yyyy-MM-dd");
    if (!dates.includes(date)) continue;
    history.push({
      medicationId: med.id,
      date,
      time: log.slotTime ?? formatTokyo(log.takenAt, "HH:mm"),
      status: log.status,
      takenAt: log.status === "taken" ? log.takenAt.toISOString() : null,
    });
  }
  return history.sort((a, b) =>
    `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`)
  );
}

export function summarize(doses: HistoryDose[]) {
  const count = (s: HistoryDose["status"]) =>
    doses.filter((d) => d.status === s).length;
  const taken = count("taken");
  const skipped = count("skipped");
  const missed = count("missed");
  const due = taken + skipped + missed;
  return {
    taken,
    skipped,
    missed,
    due,
    percent: due === 0 ? null : Math.round((taken / due) * 100),
  };
}
