/**
 * Rebuilds public/facilities from the ministry's open data (twice a year).
 *
 * 1. Download the four hospital and clinic zip files (施設票 and
 *    診療科・診療時間票) into one folder from
 *    https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/iryou/newpage_43373.html
 * 2. npm run facilities:build -- <folder>
 * 3. Update FACILITY_DATA_DATE in lib/hospitals.ts.
 */
import { spawn } from "node:child_process";
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { cellName, groupHours, type FacilityCell } from "../lib/hospitals";

const OUT = "public/facilities";

function parseLine(line: string): string[] {
  const fields: string[] = [];
  const re = /(?:"((?:[^"]|"")*)"|([^,]*))(?:,|$)/y;
  while (re.lastIndex < line.length) {
    const m = re.exec(line);
    if (!m) throw new Error(`Unreadable line: ${line.slice(0, 80)}`);
    fields.push(m[1] !== undefined ? m[1].replace(/""/g, '"') : m[2]);
  }
  if (line.endsWith(",")) fields.push("");
  return fields;
}

/** Calls back with a getter by column name, and fails if a column is gone. */
async function readCsv(
  zip: string,
  onRow: (get: (column: string) => string) => void
) {
  const unzip = spawn("unzip", ["-p", zip], {
    stdio: ["ignore", "pipe", "inherit"],
  });
  const exited = new Promise<number | null>((r) => unzip.on("close", r));
  let columns: Map<string, number> | null = null;
  for await (const line of createInterface({ input: unzip.stdout })) {
    const fields = parseLine(line.replace(/^\uFEFF/, ""));
    if (!columns) {
      columns = new Map(fields.map((name, i) => [name, i]));
      continue;
    }
    const known = columns;
    if (fields.length !== known.size) throw new Error(`Bad row in ${zip}`);
    onRow((column) => {
      const i = known.get(column);
      if (i === undefined) throw new Error(`No column ${column} in ${zip}`);
      return fields[i].trim();
    });
  }
  if ((await exited) !== 0) throw new Error(`Could not read ${zip}`);
}

const DAYS = ["月", "火", "水", "木", "金", "土", "日", "祝"];

async function main() {
  const dir = process.argv[2];
  if (!dir) throw new Error("Usage: npm run facilities:build -- <folder>");
  const find = (prefix: string) => {
    const found = readdirSync(dir).filter(
      (f) => f.startsWith(prefix) && f.endsWith(".zip")
    );
    if (found.length !== 1) throw new Error(`Need exactly one ${prefix}*.zip`);
    return join(dir, found[0]);
  };

  // facility -> speciality -> day -> opening times
  const schedules = new Map<string, Map<string, string[][]>>();
  for (const prefix of ["01-2_", "02-2_"]) {
    await readCsv(find(prefix), (get) => {
      const id = get("ID");
      const speciality = get("診療科目名").normalize("NFKC");
      const byName = schedules.get(id) ?? new Map<string, string[][]>();
      schedules.set(id, byName);
      const week = byName.get(speciality) ?? DAYS.map(() => []);
      byName.set(speciality, week);
      DAYS.forEach((day, i) => {
        const from = get(`${day}_診療開始時間`);
        const to = get(`${day}_診療終了時間`);
        if (from && to) week[i].push(`${from}-${to}`);
      });
    });
  }

  type Building = FacilityCell & { seen: Map<string, number> };
  const cells = new Map<string, Building>();
  let kept = 0;
  let skipped = 0;
  for (const prefix of ["01-1_", "02-1_"]) {
    await readCsv(find(prefix), (get) => {
      const lat = Number(get("所在地座標（緯度）"));
      const lon = Number(get("所在地座標（経度）"));
      const name = get("正式名称").normalize("NFKC");
      if (!name || !(lat > 20 && lat < 46 && lon > 122 && lon < 154)) {
        skipped++;
        return;
      }
      const key = cellName({ lat, lon });
      const cell: Building = cells.get(key) ?? {
        specialities: [],
        hours: [],
        rows: [],
        seen: new Map(),
      };
      cells.set(key, cell);
      const indexOf = <T,>(list: T[], value: T) => {
        const text = JSON.stringify(value);
        const at = cell.seen.get(text) ?? list.push(value) - 1;
        cell.seen.set(text, at);
        return at;
      };

      const byName = schedules.get(get("ID")) ?? new Map<string, string[][]>();
      const weeks = new Set(
        [...byName.values()].map((week) =>
          JSON.stringify(groupHours(week.map((t) => [...new Set(t)].sort().join("、"))))
        )
      );
      const hours: string[] =
        weeks.size > 1
          ? ["診療科により異なります"]
          : JSON.parse([...weeks][0] ?? "[]");

      cell.rows.push([
        name,
        prefix === "01-1_" ? 1 : 0,
        Number(lat.toFixed(5)),
        Number(lon.toFixed(5)),
        get("所在地").normalize("NFKC"),
        get("案内用ホームページアドレス"),
        [...byName.keys()].map((s) => indexOf(cell.specialities, s)),
        indexOf(cell.hours, hours),
      ]);
      kept++;
    });
  }
  if (kept < 80000) throw new Error(`Only ${kept} facilities; not replacing`);

  rmSync(OUT, { recursive: true, force: true });
  mkdirSync(OUT, { recursive: true });
  for (const [key, { specialities, hours, rows }] of cells) {
    writeFileSync(
      join(OUT, `${key}.json`),
      JSON.stringify({ specialities, hours, rows } satisfies FacilityCell)
    );
  }
  console.log(`${kept} facilities in ${cells.size} files, ${skipped} without a position`);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
