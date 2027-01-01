"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink, MapPin, Navigation, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  FACILITY_DATA_DATE,
  findNearby,
  formatDistance,
  formatHours,
  matchesWord,
  unpackCell,
  type Facility,
  type FoundFacility,
  type Position,
} from "@/lib/hospitals";
import { cn } from "@/lib/utils";
import { useTr } from "@/lib/i18n/use-tr";

const PAGE_SIZE = 20;
const SHOWN_SPECIALITIES = 6;

/** Official search, which also lists facilities missing from the open data. */
const NAVII_URL = "https://www.iryou.teikyouseido.mhlw.go.jp/";
const DATA_URL =
  "https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/iryou/newpage_43373.html";

const PHONE_URL =
  "https://kouseikyoku.mhlw.go.jp/kantoshinetsu/chousa/shitei.html";

const cells = new Map<string, Facility[]>();

async function loadCell(name: string): Promise<Facility[]> {
  const known = cells.get(name);
  if (known) return known;
  const res = await fetch(`/facilities/${name}.json`);
  // Squares without any facility have no file.
  if (!res.ok && res.status !== 404) {
    throw new Error("検索できませんでした。少し待ってから、もう一度お試しください。");
  }
  const list = res.ok ? unpackCell(await res.json()) : [];
  cells.set(name, list);
  return list;
}

function getPosition(): Promise<Position> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("この端末では位置情報を使えません。"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lon: p.coords.longitude }),
      (e) =>
        reject(
          new Error(
            e.code === e.PERMISSION_DENIED
              ? "位置情報が許可されていません。スマホの設定で、このアプリまたはSafariの位置情報を許可してください。"
              : "現在地を取得できませんでした。電波の良い場所で、もう一度お試しください。"
          )
        ),
      { timeout: 15000, maximumAge: 60000 }
    );
  });
}

const google = (query: string) =>
  `https://www.google.com/search?q=${encodeURIComponent(query)}`;

function FacilityItem({ f }: { f: FoundFacility }) {
  const { tr, locale } = useTr();
  const more = f.specialities.length - SHOWN_SPECIALITIES;
  return (
    <li className="rounded-2xl border border-border bg-surface-elevated p-4">
      <div className="flex items-start justify-between gap-3">
        <h2 className="font-bold leading-snug">{f.name}</h2>
        <span className="shrink-0 font-display font-bold text-water-dark">
          {formatDistance(f.meters)}
        </span>
      </div>
      <p className="mt-1 text-sm">
        {f.specialities.slice(0, SHOWN_SPECIALITIES).map((s) => tr(s)).join(locale === "ja" ? "、" : ", ")}
        {more > 0 && tr(" ほか{0}科", more)}
      </p>
      <p className="mt-1 text-sm text-muted">{f.address}</p>
      {f.hours.length > 0 && (
        <div className="mt-2 text-sm">
          <p className="text-muted">{tr("診療時間")}</p>
          {f.hours.map((line) => (
            <p key={line}>{formatHours(line, locale)}</p>
          ))}
        </div>
      )}
      <div className="mt-3 grid grid-cols-2 gap-2">
        {f.phone ? (
          <a
            href={`tel:${f.phone.replace(/-/g, "")}`}
            aria-label={tr("{0}に電話する", f.name)}
            className="flex min-h-11 items-center justify-center gap-2 rounded-full bg-emerald-nut-dark px-3 text-sm font-medium text-white"
          >
            <Phone className="h-4 w-4 shrink-0" aria-hidden />
            {f.phone}
          </a>
        ) : (
          <a
            href={google(tr("{0} {1} 電話番号", f.name, f.address))}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-11 items-center justify-center gap-2 rounded-full border border-border px-3 text-sm font-medium"
          >
            <Phone className="h-4 w-4 shrink-0" aria-hidden />
            {tr("番号を検索")}
          </a>
        )}
        <a
          href={`https://www.google.com/maps/dir/?api=1&destination=${f.lat},${f.lon}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-11 items-center justify-center gap-2 rounded-full border border-border px-3 text-sm font-medium"
        >
          <Navigation className="h-4 w-4 shrink-0" aria-hidden />
          {tr("道順")}
        </a>
      </div>
      {f.website && (
        <a
          href={f.website}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-block py-1 text-sm text-water-dark underline"
        >
          {tr("公式サイト")}
        </a>
      )}
    </li>
  );
}

export default function HospitalsPage() {
  const { tr } = useTr();
  const [hospitalsOnly, setHospitalsOnly] = useState(false);
  const [word, setWord] = useState("");
  const [here, setHere] = useState<Position | null>(null);
  const [result, setResult] = useState<{
    list: FoundFacility[];
    radius: number;
  } | null>(null);
  const [shown, setShown] = useState(PAGE_SIZE);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState("");

  async function locate() {
    setLocating(true);
    setError("");
    try {
      const position = await getPosition();
      if (
        position.lat < 20 ||
        position.lat > 46 ||
        position.lon < 122 ||
        position.lon > 154
      ) {
        throw new Error(tr("日本国内の病院だけを検索できます。"));
      }
      setHere(position);
    } catch (e) {
      setError(tr((e as Error).message));
    } finally {
      setLocating(false);
    }
  }

  // Filtering is part of the search: a rarer speciality needs a wider circle.
  useEffect(() => {
    if (!here) return;
    let current = true;
    findNearby(
      here,
      (f) =>
        (!hospitalsOnly || f.kind === "hospital") && matchesWord(f, word, tr),
      loadCell
    )
      .then((found) => {
        if (!current) return;
        setResult(found);
        setShown(PAGE_SIZE);
        setError("");
      })
      .catch(() => {
        if (!current) return;
        setResult(null);
        setError(
          tr("検索できませんでした。通信状況を確認して、もう一度「現在地から探す」を押してください。")
        );
      });
    return () => {
      current = false;
    };
  }, [here, hospitalsOnly, word, tr]);

  return (
    <div className="space-y-5">
      <div>
        <Link href="/health" className="text-sm text-muted">
          {tr("← 健康")}
        </Link>
        <h1 className="mt-2 text-2xl font-bold">{tr("近くの病院")}</h1>
      </div>

      <Link
        href="/emergency"
        className="flex min-h-12 items-center gap-2 rounded-2xl bg-alarm px-4 text-sm font-medium text-white"
      >
        <Phone className="h-4 w-4 shrink-0" aria-hidden />
        {tr("急を要するときは119へ（緊急の電話番号）")}
      </Link>

      <div>
        <Button
          variant="water"
          className="h-12 w-full gap-2"
          disabled={locating}
          onClick={locate}
        >
          <MapPin className="h-5 w-5" aria-hidden />
          {locating ? tr("現在地を確認しています...") : tr("現在地から探す")}
        </Button>
        <p className="mt-2 text-xs text-muted">
          {tr("距離はこの端末の中で計算します。正確な現在地をこのアプリのサーバーに送ったり、保存したりしません。")}
        </p>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800"
        >
          {error}
        </p>
      )}

      {result && (
        <section className="space-y-3">
          <Input
            type="search"
            aria-label={tr("診療科や名前で絞り込む")}
            placeholder={tr("診療科や名前（例：眼科）")}
            value={word}
            onChange={(e) => setWord(e.target.value)}
          />
          <div
            role="group"
            aria-label={tr("施設の種類")}
            className="flex gap-2 rounded-full bg-foil p-1"
          >
            {[false, true].map((only) => (
              <button
                key={String(only)}
                type="button"
                aria-pressed={hospitalsOnly === only}
                onClick={() => setHospitalsOnly(only)}
                className={cn(
                  "min-h-11 flex-1 rounded-full text-sm font-medium",
                  hospitalsOnly === only ? "bg-white shadow-sm" : "text-muted"
                )}
              >
                {only ? tr("病院のみ") : tr("診療所も含む")}
              </button>
            ))}
          </div>
          <p role="status" className="text-sm">
            {tr("半径{0}km以内に{1}件", result.radius / 1000, result.list.length)}
          </p>
          <p className="text-sm text-muted">
            {tr(
              "{0}時点の情報です。休診日や受付時間は変わることがあるため、行く前に電話などで確認してください。",
              FACILITY_DATA_DATE.replaceAll("-", "/")
            )}
          </p>
          <ul className="space-y-3">
            {result.list.slice(0, shown).map((f) => (
              <FacilityItem key={`${f.name}${f.lat}${f.lon}`} f={f} />
            ))}
          </ul>
          {result.list.length > shown && (
            <Button
              variant="outline"
              className="w-full"
              onClick={() => setShown(shown + PAGE_SIZE)}
            >
              {tr("もっと見る")}
            </Button>
          )}
        </section>
      )}

      <a
        href={NAVII_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="flex min-h-14 items-center gap-3 rounded-2xl border border-border bg-surface-elevated px-4 text-sm font-medium"
      >
        <span className="flex-1">{tr("厚生労働省の公式検索「ナビイ」で探す")}</span>
        <ExternalLink className="h-4 w-4 shrink-0 text-muted" aria-hidden />
      </a>
      <p className="text-xs text-muted">
        {tr("出典：")}
        <a
          href={DATA_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          {tr("厚生労働省「医療情報ネット（ナビイ）オープンデータ」")}
        </a>
        、
        <a
          href={PHONE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          {tr("関東信越厚生局「保険医療機関・保険薬局の指定一覧」")}
        </a>
        {tr("（電話番号、2026/12/01時点）を加工して作成。電話番号は関東甲信越の施設の一部だけに表示されます。位置が登録されていない施設は表示されません。")}
      </p>
    </div>
  );
}
