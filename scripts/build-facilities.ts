/**
 * Rebuilds public/facilities from the ministry's open data (twice a year).
 *
 * 1. Download the four hospital and clinic zip files (施設票 and
 *    診療科・診療時間票) into one folder from
 *    https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/iryou/newpage_43373.html
 * 2. Phone numbers, for the prefectures they are published for as Excel files:
 *    download the 医科 and 医科（歯科併設） zip files into the same folder from
 *    https://kouseikyoku.mhlw.go.jp/kantoshinetsu/chousa/shitei.html
 * 3. npm run facilities:build -- <folder>
 * 4. Update the dates in lib/hospitals.ts.
 */
import { execFileSync, spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";
import {
  cleanPhone,
  matchPhones,
  type Listed,
  type Unlisted,
} from "../lib/facility-phones";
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

const MAX_XML = 512 * 1024 * 1024;

const unescapeXml = (s: string) =>
  s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");

const xmlText = (xml: string) =>
  unescapeXml(
    [...xml.replace(/<rPh\b[\s\S]*?<\/rPh>/g, "").matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/g)]
      .map((m) => m[1])
      .join("")
  );

/** Rows of every sheet as cells by column letter. */
function* readXlsx(file: string): Generator<Record<string, string>> {
  const unzip = (...args: string[]) =>
    execFileSync("unzip", args, { maxBuffer: MAX_XML }).toString("utf8");
  const names = unzip("-Z1", file).split("\n");
  const shared = names.includes("xl/sharedStrings.xml")
    ? [
        ...unzip("-p", file, "xl/sharedStrings.xml").matchAll(
          /<si\b[^>]*>([\s\S]*?)<\/si>/g
        ),
      ].map((m) => xmlText(m[1]))
    : [];
  for (const sheet of names.filter((n) => /^xl\/worksheets\/sheet\d+\.xml$/.test(n))) {
    for (const row of unzip("-p", file, sheet).matchAll(/<row\b[^>]*>([\s\S]*?)<\/row>/g)) {
      const cells: Record<string, string> = {};
      for (const c of row[1].matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
        const column = c[1].match(/\br="([A-Z]+)/)?.[1];
        const type = c[1].match(/\bt="(\w+)"/)?.[1];
        const value = c[2]?.match(/<v>([\s\S]*?)<\/v>/)?.[1];
        if (!column) continue;
        if (type === "inlineStr") cells[column] = xmlText(c[2] ?? "");
        else if (value !== undefined)
          cells[column] = type === "s" ? shared[Number(value)] : unescapeXml(value);
      }
      yield cells;
    }
  }
}

/** Listed facilities by prefecture code, from every list in the folder. */
function readPhoneLists(dir: string): Map<string, Listed[]> {
  const lists = new Map<string, Listed[]>();
  const temp = mkdtempSync(join(tmpdir(), "facilities-"));
  try {
    for (const zip of readdirSync(dir).filter((f) => /^shitei_.*\.zip$/.test(f))) {
      const out = join(temp, zip);
      mkdirSync(out);
      // File names are in a legacy encoding; only their leading digits matter.
      const entries = execFileSync("unzip", ["-Z1", join(dir, zip)])
        .toString("latin1")
        .split("\n")
        .filter((n) => n.endsWith(".xlsx"));
      for (const entry of entries) {
        const code = entry.match(/\/(\d\d)\d/)?.[1];
        if (!code) throw new Error(`No prefecture code in ${zip}`);
        const file = join(out, `${code}.xlsx`);
        writeFileSync(
          file,
          execFileSync("unzip", ["-p", join(dir, zip), `*/${code}?*.xlsx`], {
            maxBuffer: MAX_XML,
          })
        );
        const list = lists.get(code) ?? [];
        lists.set(code, list);
        for (const { A, C, D, E } of readXlsx(file)) {
          const phone = cleanPhone(E ?? "");
          if (/^\d+$/.test(A ?? "") && C && D?.startsWith("〒") && phone) {
            list.push({ name: C, address: D, phone });
          }
        }
        if (list.length === 0) throw new Error(`No phone numbers read for ${code}`);
      }
    }
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
  return lists;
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

  const phoneLists = readPhoneLists(dir);
  const byPrefecture = new Map<string, Unlisted[]>();
  for (const prefix of ["01-1_", "02-1_"]) {
    await readCsv(find(prefix), (get) => {
      const code = get("都道府県コード");
      const list = byPrefecture.get(code) ?? [];
      byPrefecture.set(code, list);
      list.push({ id: get("ID"), name: get("正式名称"), address: get("所在地") });
    });
  }
  const phones = new Map<string, string>();
  for (const [code, listed] of phoneLists) {
    const all = byPrefecture.get(code) ?? [];
    const found = matchPhones(all, listed);
    for (const [id, phone] of found) phones.set(id, phone);
    console.log(`Prefecture ${code}: ${found.size} of ${all.length} have a phone number`);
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
        phones.get(get("ID")) ?? "",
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
