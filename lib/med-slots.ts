import { isScheduledOn, type DaySchedule } from "@/lib/med-schedule";
import type { DoseLogStatus } from "@/lib/db/schema";
import { formatTokyo } from "@/lib/timezone";

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

const PRE_DOSE_MINUTES = 5;
const PRE_DOSE_TOLERANCE = 3;
const OVERDUE_GRACE_MINUTES = 15;
/** How long last night's dose can still be logged or chased after midnight. */
const CARRY_OVER_MINUTES = 4 * 60;
/** How early tomorrow's first dose can be logged before midnight. */
const EARLY_MINUTES = 60;
/** A snooze set late at night keeps its dose open this long after it ends. */
const SNOOZE_OPEN_MINUTES = 60;
/** Logs without a usable slot only count for a dose this close. */
const UNSLOTTED_MATCH_MINUTES = 120;

export type DoseLog = {
  id: string;
  medicationId: string;
  takenAt: Date;
  slotDate: string | null;
  slotTime: string | null;
  status: DoseLogStatus;
};

export type DoseSnooze = {
  medicationId: string;
  slotDate: string;
  slotTime: string;
  until: Date;
};

export type DoseOccurrence = {
  /** Tokyo calendar date the dose is scheduled for (yyyy-MM-dd) */
  date: string;
  /** HH:mm */
  time: string;
  at: Date;
  status: "open" | DoseLogStatus;
  takenAt: Date | null;
  logId: string | null;
  snoozedUntil: Date | null;
};

export function parseTimeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
}

/** "8:00" / "０８：００" -> "08:00"; null when it is not a valid time. */
export function normalizeTime(raw: string): string | null {
  const match = raw.normalize("NFKC").trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match || Number(match[1]) > 23 || Number(match[2]) > 59) return null;
  return `${match[1].padStart(2, "0")}:${match[2]}`;
}

/** Also repairs rows saved before validation, e.g. ["8:00、20:00"]. */
export function normalizeScheduleTimes(raw: string[]) {
  const times = new Set<string>();
  const invalid: string[] = [];
  for (const part of raw.flatMap((r) => r.split(/[,、，\s]+/)).filter(Boolean)) {
    const time = normalizeTime(part);
    if (time) times.add(time);
    else invalid.push(part);
  }
  return { times: [...times].sort(), invalid };
}

export function startOfYesterdayTokyo(now: Date): Date {
  const date = formatTokyo(new Date(now.getTime() - DAY), "yyyy-MM-dd");
  return new Date(`${date}T00:00:00+09:00`);
}

/**
 * Yesterday's, today's and tomorrow's doses with the log that covers each.
 * `logs` must include everything taken since startOfYesterdayTokyo(now).
 */
export function getDoseOccurrences(
  med: { id: string; scheduleTimes: string[] } & DaySchedule,
  logs: DoseLog[],
  now: Date,
  snoozes: DoseSnooze[] = []
): DoseOccurrence[] {
  const { times } = normalizeScheduleTimes(med.scheduleTimes);
  const doses: DoseOccurrence[] = [-DAY, 0, DAY].flatMap((offset) => {
    const date = formatTokyo(new Date(now.getTime() + offset), "yyyy-MM-dd");
    if (!isScheduledOn(med, date)) return [];
    return times.map((time) => ({
      date,
      time,
      at: new Date(`${date}T${time}:00+09:00`),
      status: "open",
      takenAt: null,
      logId: null,
      snoozedUntil:
        snoozes.find(
          (s) =>
            s.medicationId === med.id &&
            s.slotDate === date &&
            s.slotTime === time
        )?.until ?? null,
    }));
  });

  matchLogs(doses, med.id, logs);
  return doses;
}

/** Marks the doses covered by `logs` and returns the logs that fit none. */
export function matchLogs(
  doses: DoseOccurrence[],
  medicationId: string,
  logs: DoseLog[]
): DoseLog[] {
  const unmatched: DoseLog[] = [];
  const extra: DoseLog[] = [];
  for (const log of logs) {
    if (log.medicationId !== medicationId) continue;
    const dose = doses.find(
      (d) => !d.logId && d.date === log.slotDate && d.time === log.slotTime
    );
    if (dose) claim(dose, log);
    // A skip only ever applies to the exact dose it was made for.
    else if (log.status === "taken") unmatched.push(log);
    else extra.push(log);
  }

  // Logs from before slots were stored, or whose slot was since rescheduled.
  unmatched.sort((a, b) => a.takenAt.getTime() - b.takenAt.getTime());
  for (const log of unmatched) {
    const distance = (d: DoseOccurrence) =>
      Math.abs(d.at.getTime() - log.takenAt.getTime());
    const nearest = doses
      .filter((d) => !d.logId && distance(d) <= UNSLOTTED_MATCH_MINUTES * MINUTE)
      .sort((a, b) => distance(a) - distance(b))[0];
    if (nearest) claim(nearest, log);
    else extra.push(log);
  }
  return extra;
}

function claim(dose: DoseOccurrence, log: DoseLog) {
  dose.status = log.status;
  dose.takenAt = log.status === "taken" ? log.takenAt : null;
  dose.logId = log.id;
}

/** Whether a dose from before midnight is still open. */
function carriesOver(dose: DoseOccurrence, now: Date): boolean {
  const minutesSince = (t: Date) => (now.getTime() - t.getTime()) / MINUTE;
  return (
    minutesSince(dose.at) <= CARRY_OVER_MINUTES ||
    (!!dose.snoozedUntil &&
      minutesSince(dose.snoozedUntil) <= SNOOZE_OPEN_MINUTES)
  );
}

/** True once an open dose can no longer be recorded. */
export function isPastLogging(dose: DoseOccurrence, now: Date): boolean {
  return dose.date < formatTokyo(now, "yyyy-MM-dd") && !carriesOver(dose, now);
}

/** Doses the user can log right now. */
export function getVisibleDoses(
  doses: DoseOccurrence[],
  medCreatedAt: Date,
  now: Date
): DoseOccurrence[] {
  const today = formatTokyo(now, "yyyy-MM-dd");
  return doses.filter((d) => {
    if (d.date === today) return true;
    const minutesUntil = (d.at.getTime() - now.getTime()) / MINUTE;
    if (d.date > today) return minutesUntil <= EARLY_MINUTES;
    return d.at >= medCreatedAt && carriesOver(d, now);
  });
}

export function dueReminder(
  dose: DoseOccurrence,
  medCreatedAt: Date,
  now: Date
): "pre_dose" | "overdue_hourly" | null {
  if (dose.status !== "open") return null;
  const isOpenDay =
    dose.date >= formatTokyo(now, "yyyy-MM-dd") || carriesOver(dose, now);

  // The user picked this moment, so it replaces the usual timing.
  if (dose.snoozedUntil) {
    return now >= dose.snoozedUntil && isOpenDay ? "overdue_hourly" : null;
  }
  if (dose.at < medCreatedAt) return null;

  const nowMinute = Math.floor(now.getTime() / MINUTE);
  const minutesUntil = dose.at.getTime() / MINUTE - nowMinute;
  if (Math.abs(minutesUntil - PRE_DOSE_MINUTES) <= PRE_DOSE_TOLERANCE) {
    return "pre_dose";
  }

  if (-minutesUntil >= OVERDUE_GRACE_MINUTES && isOpenDay) {
    return "overdue_hourly";
  }
  return null;
}

export function doseTag(medicationId: string, date: string, time: string) {
  return `dose:${medicationId}:${date}:${time}`;
}

/** Same for the whole snooze, so a reminder keyed by it is sent once. */
export function snoozeBucket(dose: DoseOccurrence): string {
  return `${dose.date}:s${dose.snoozedUntil?.getTime()}`;
}

/**
 * Which repeat of an overdue push this is; each is sent once. Every 15 minutes
 * for the first hour after the grace period or snooze, then once per hour.
 */
export function overduePushBucket(dose: DoseOccurrence, now: Date): string {
  const from =
    dose.snoozedUntil?.getTime() ??
    dose.at.getTime() + OVERDUE_GRACE_MINUTES * MINUTE;
  const minutes = Math.floor((now.getTime() - from) / MINUTE);
  const prefix = dose.snoozedUntil ? snoozeBucket(dose) : dose.date;
  return minutes < 60
    ? `${prefix}:q${Math.floor(minutes / 15)}`
    : `${prefix}:h${Math.floor(minutes / 60)}`;
}

export function getNowMinutesTokyo(now = new Date()): number {
  return parseTimeToMinutes(formatTokyo(now, "HH:mm"));
}

export function isInQuietHours(
  nowMinutes: number,
  quietStart?: string | null,
  quietEnd?: string | null
): boolean {
  if (!quietStart || !quietEnd) return false;
  const start = parseTimeToMinutes(quietStart);
  const end = parseTimeToMinutes(quietEnd);
  if (start <= end) {
    return nowMinutes >= start && nowMinutes < end;
  }
  return nowMinutes >= start || nowMinutes < end;
}
