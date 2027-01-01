import type { Locale, Prefecture } from "@/lib/profile";

export const OFFICE: Record<Prefecture, string> = {
  ibaraki: "080000",
  tochigi: "090000",
  gunma: "100000",
  saitama: "110000",
  chiba: "120000",
  tokyo: "130000",
  kanagawa: "140000",
};

export function officialWarningsUrl(prefecture: Prefecture): string {
  return `https://www.jma.go.jp/bosai/warning/#area_type=offices&area_code=${OFFICE[prefecture]}`;
}

export const REGION: Record<string, Record<Locale, string>> = {
  "080010": { ja: "北部", vi: "Phía bắc" },
  "080020": { ja: "南部", vi: "Phía nam" },
  "090010": { ja: "南部", vi: "Phía nam" },
  "090020": { ja: "北部", vi: "Phía bắc" },
  "100010": { ja: "南部", vi: "Phía nam" },
  "100020": { ja: "北部", vi: "Phía bắc" },
  "110010": { ja: "南部", vi: "Phía nam" },
  "110020": { ja: "北部", vi: "Phía bắc" },
  "110030": { ja: "秩父地方", vi: "Vùng Chichibu" },
  "120010": { ja: "北西部", vi: "Tây bắc" },
  "120020": { ja: "北東部", vi: "Đông bắc" },
  "120030": { ja: "南部", vi: "Phía nam" },
  "130010": { ja: "東京地方", vi: "Tokyo (trừ các đảo)" },
  "130020": { ja: "伊豆諸島北部", vi: "Bắc quần đảo Izu" },
  "130030": { ja: "伊豆諸島南部", vi: "Nam quần đảo Izu" },
  "130040": { ja: "小笠原諸島", vi: "Quần đảo Ogasawara" },
  "140010": { ja: "東部", vi: "Phía đông" },
  "140020": { ja: "西部", vi: "Phía tây" },
};
/** Far from everyone who just says "Tokyo". */
export const ISLANDS = ["130020", "130030", "130040"];

/** 2 advisory, 3 warning, 4 urgent warning, 5 emergency warning; 0 = not known. */
export type Level = 0 | 2 | 3 | 4 | 5;
/** Shown on top of the home screen from here on. */
export const SERIOUS: Level = 3;

const LEVEL: Record<Exclude<Level, 0>, Record<Locale, string>> = {
  2: { ja: "注意報", vi: "Chú ý" },
  3: { ja: "警報", vi: "Cảnh báo" },
  4: { ja: "危険警報", vi: "Cảnh báo nguy hiểm" },
  5: { ja: "特別警報", vi: "Cảnh báo đặc biệt" },
};

const HAZARD = {
  rain: { ja: "大雨", vi: "mưa lớn" },
  landslide: { ja: "土砂災害", vi: "sạt lở đất" },
  tide: { ja: "高潮", vi: "triều cường" },
  gale: { ja: "強風", vi: "gió mạnh" },
  storm: { ja: "暴風", vi: "gió bão" },
  blowing_snow: { ja: "風雪", vi: "gió tuyết" },
  snowstorm: { ja: "暴風雪", vi: "bão tuyết" },
  snow: { ja: "大雪", vi: "tuyết dày" },
  wave: { ja: "波浪", vi: "sóng cao" },
  thunder: { ja: "雷", vi: "sấm sét" },
  melting: { ja: "融雪", vi: "tuyết tan" },
  fog: { ja: "濃霧", vi: "sương mù dày" },
  dry: { ja: "乾燥", vi: "không khí khô, dễ cháy" },
  avalanche: { ja: "なだれ", vi: "lở tuyết" },
  cold: { ja: "低温", vi: "nhiệt độ thấp" },
  frost: { ja: "霜", vi: "sương giá" },
  ice: { ja: "着氷", vi: "đóng băng" },
  snow_stick: { ja: "着雪", vi: "tuyết bám" },
} as const satisfies Record<string, Record<Locale, string>>;

/** The agency's codes, as its own page reads them. */
const CODE: Record<string, [keyof typeof HAZARD, Exclude<Level, 0>]> = {
  "33": ["rain", 5], "43": ["rain", 4], "03": ["rain", 3], "10": ["rain", 2],
  "39": ["landslide", 5], "49": ["landslide", 4], "09": ["landslide", 3], "29": ["landslide", 2],
  "38": ["tide", 5], "48": ["tide", 4], "08": ["tide", 3], "19": ["tide", 2],
  "35": ["storm", 5], "05": ["storm", 3], "15": ["gale", 2],
  "32": ["snowstorm", 5], "02": ["snowstorm", 3], "13": ["blowing_snow", 2],
  "36": ["snow", 5], "06": ["snow", 3], "12": ["snow", 2],
  "37": ["wave", 5], "07": ["wave", 3], "16": ["wave", 2],
  "14": ["thunder", 2], "17": ["melting", 2], "20": ["fog", 2], "21": ["dry", 2],
  "22": ["avalanche", 2], "23": ["cold", 2], "24": ["frost", 2], "25": ["ice", 2],
  "26": ["snow_stick", 2],
};

export const levelOf = (code: string): Level => CODE[code]?.[1] ?? 0;

export function warningLabel(code: string, locale: Locale): string {
  const known = CODE[code];
  if (!known) return locale === "vi" ? "Cảnh báo khác, xem trang chính thức" : "その他（公式ページを確認）";
  const [hazard, level] = known;
  return locale === "vi"
    ? `${LEVEL[level].vi}: ${HAZARD[hazard].vi} (${HAZARD[hazard].ja}${LEVEL[level].ja})`
    : `${HAZARD[hazard].ja}${LEVEL[level].ja}`;
}

export type AreaWarnings = {
  /** Null for the person's own city. */
  region: Record<Locale, string> | null;
  /** Most serious first. */
  codes: string[];
};
export type Warnings = {
  /** The city the codes are for, or null when they are per region. */
  city: string | null;
  areas: AreaWarnings[];
};
