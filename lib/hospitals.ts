/**
 * Nearby hospitals and clinics, from the health ministry's open data.
 *
 * The data is split into static files, one per 0.1 degree square (about 10km),
 * so the phone can work out what is near without sending its position anywhere.
 * scripts/build-facilities.ts writes the files.
 */

import type { Locale } from "@/lib/profile";

export const FACILITY_DATA_DATE = "2026-12-01";

export type Facility = {
  name: string;
  kind: "hospital" | "clinic";
  lat: number;
  lon: number;
  address: string;
  website: string | null;
  /** Known for most facilities in and around Kanto, see build-facilities. */
  phone: string | null;
  specialities: string[];
  /** One line per group of days; empty when not reported. */
  hours: string[];
};

/** Specialities and hours repeat a lot, so rows refer to them by position. */
export type FacilityCell = {
  specialities: string[];
  hours: string[][];
  rows: [
    name: string,
    isHospital: 0 | 1,
    lat: number,
    lon: number,
    address: string,
    website: string,
    specialities: number[],
    hours: number,
    phone: string,
  ][];
};

export type Position = { lat: number; lon: number };

const cellIndex = (degrees: number) => Math.floor(degrees * 10 + 1e-9);

export function cellName({ lat, lon }: Position): string {
  return `${cellIndex(lat)}_${cellIndex(lon)}`;
}

const METERS_PER_DEGREE = 111_320;

/** Every square touched by a circle around the position. */
export function cellsAround({ lat, lon }: Position, meters: number): string[] {
  const dLat = meters / METERS_PER_DEGREE;
  const dLon = dLat / Math.cos(((Math.abs(lat) + dLat) * Math.PI) / 180);
  const names: string[] = [];
  for (let y = cellIndex(lat - dLat); y <= cellIndex(lat + dLat); y++) {
    for (let x = cellIndex(lon - dLon); x <= cellIndex(lon + dLon); x++) {
      names.push(`${y}_${x}`);
    }
  }
  return names;
}

export function unpackCell(cell: FacilityCell): Facility[] {
  return cell.rows.map(
    ([name, isHospital, lat, lon, address, website, specialities, hours, phone]) => ({
      name,
      kind: isHospital ? "hospital" : "clinic",
      lat,
      lon,
      address,
      website: /^https?:\/\//i.test(website) ? website : null,
      specialities: specialities.map((i) => cell.specialities[i]),
      hours: cell.hours[hours] ?? [],
      phone: phone || null,
    })
  );
}

export function distanceMeters(a: Position, b: Position): number {
  const x =
    (b.lon - a.lon) * Math.cos((((a.lat + b.lat) / 2) * Math.PI) / 180);
  return Math.hypot(x, b.lat - a.lat) * METERS_PER_DEGREE;
}

export function formatDistance(meters: number): string {
  return meters < 995
    ? `${Math.max(10, Math.round(meters / 10) * 10)}m`
    : `${(meters / 1000).toFixed(1)}km`;
}

export type FoundFacility = Facility & { meters: number };

/** Widened until enough are found, so that the nearest are never cut off. */
const RADII_M = [1000, 3000, 10000, 25000];
const ENOUGH = 8;

export async function findNearby(
  here: Position,
  matches: (facility: Facility) => boolean,
  loadCell: (name: string) => Promise<Facility[]>
): Promise<{ list: FoundFacility[]; radius: number }> {
  let list: FoundFacility[] = [];
  let radius = 0;
  for (radius of RADII_M) {
    const cells = await Promise.all(cellsAround(here, radius).map(loadCell));
    list = cells
      .flat()
      .map((f) => ({ ...f, meters: distanceMeters(here, f) }))
      .filter((f) => f.meters <= radius && matches(f));
    if (list.length >= ENOUGH) break;
  }
  return { list: list.sort((a, b) => a.meters - b.meters), radius };
}

/** Ignores width, case and Vietnamese accents, which people often leave out. */
const fold = (s: string) =>
  s
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/đ/g, "d");

export function matchesWord(
  facility: Facility,
  word: string,
  tr: (ja: string) => string = (ja) => ja
): boolean {
  return fold(
    [
      facility.name,
      facility.address,
      ...facility.specialities,
      ...facility.specialities.map((s) => tr(s)),
    ].join(" ")
  ).includes(fold(word.trim()));
}

const DAYS = ["月", "火", "水", "木", "金", "土", "日", "祝"];

/** `week` has one text per day, Monday first and public holidays last. */
export function groupHours(week: string[]): string[] {
  const lines: string[] = [];
  for (let start = 0; start < week.length; ) {
    let end = start;
    while (end + 1 < week.length && week[end + 1] === week[start]) end++;
    if (week[start]) {
      const days =
        end - start === DAYS.length - 1
          ? "毎日（祝日も）"
          : end - start >= 2
            ? `${DAYS[start]}〜${DAYS[end]}`
            : DAYS.slice(start, end + 1).join("・");
      lines.push(`${days} ${week[start]}`);
    }
    start = end + 1;
  }
  return lines;
}

const DAYS_VI = ["T2", "T3", "T4", "T5", "T6", "T7", "CN", "ngày lễ"];

/** The data holds Japanese lines from groupHours. */
export function formatHours(line: string, locale: Locale): string {
  if (locale === "ja") return line;
  if (line === "診療科により異なります") return "Tùy từng khoa";
  return line
    .replace("毎日（祝日も）", "Hằng ngày, cả ngày lễ")
    .replace("〜祝", "〜日・祝")
    .replace(/[月火水木金土日祝]/g, (day) => DAYS_VI[DAYS.indexOf(day)])
    .replace(/〜/g, "–")
    .replace(/[・、]/g, ", ");
}
