"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Printer, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { HistoryDose, summarize } from "@/lib/med-history";
import { addDays, formatDateJa, WEEKDAYS } from "@/lib/med-schedule";
import { formatTokyo } from "@/lib/timezone";
import { cn } from "@/lib/utils";

type Summary = ReturnType<typeof summarize>;

type History = {
  month: string;
  medications: {
    id: string;
    name: string;
    dosage: string;
    times: string[];
    schedule: string;
    summary: Summary;
  }[];
  summary: Summary;
  doses: HistoryDose[];
};

const STATUS_LABEL: Record<HistoryDose["status"], string> = {
  taken: "服用",
  skipped: "飲まない",
  missed: "記録なし",
  pending: "予定",
};

const MARKS = {
  all: { symbol: "✓", label: "すべて服用", style: "bg-emerald-100 text-emerald-800" },
  some: { symbol: "△", label: "一部服用", style: "bg-amber-100 text-amber-800" },
  none: { symbol: "×", label: "服用なし", style: "bg-slate-200 text-slate-700" },
};

function dayMark(doses: HistoryDose[]) {
  const past = doses.filter((d) => d.status !== "pending");
  if (past.length === 0) return null;
  const taken = past.filter((d) => d.status === "taken").length;
  return taken === past.length ? MARKS.all : taken > 0 ? MARKS.some : MARKS.none;
}

function summaryText(s: Summary) {
  if (s.percent === null) return "まだ記録がありません";
  const parts = [`服用 ${s.taken}/${s.due}回（${s.percent}%）`];
  if (s.skipped) parts.push(`飲まない ${s.skipped}回`);
  if (s.missed) parts.push(`記録なし ${s.missed}回`);
  return parts.join(" · ");
}

function monthTitle(month: string) {
  const [y, m] = month.split("-").map(Number);
  return `${y}年${m}月`;
}

function shareText(h: History) {
  return [
    `服薬の記録 ${monthTitle(h.month)}`,
    ...h.medications.map(
      (m) =>
        `\n■ ${m.name}（${m.dosage}）\n現在の予定: ${m.schedule} ${m.times.join("、")}\n${summaryText(m.summary)}`
    ),
  ].join("\n");
}

export default function MedicationHistoryPage() {
  const today = formatTokyo(new Date(), "yyyy-MM-dd");
  const thisMonth = today.slice(0, 7);
  const [month, setMonth] = useState(thisMonth);
  const [data, setData] = useState<History | null>(null);
  const [error, setError] = useState(false);
  const [selected, setSelected] = useState(today);
  const [shareStatus, setShareStatus] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setData(null);
    setError(false);
    fetch(`/api/medications/history?month=${month}`, {
      signal: controller.signal,
    })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setData)
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      });
    return () => controller.abort();
  }, [month]);

  const byDate = useMemo(() => {
    const map = new Map<string, HistoryDose[]>();
    for (const d of data?.doses ?? []) {
      map.set(d.date, [...(map.get(d.date) ?? []), d]);
    }
    return map;
  }, [data]);

  function move(to: string) {
    setMonth(to);
    setSelected(to === thisMonth ? today : `${to}-01`);
  }

  async function share(history: History) {
    setShareStatus("");
    const text = shareText(history);
    try {
      if (navigator.share) {
        await navigator.share({ text });
      } else {
        await navigator.clipboard.writeText(text);
        setShareStatus("コピーしました");
      }
    } catch (e) {
      // Closing the share sheet is not a failure.
      if (e instanceof Error && e.name === "AbortError") return;
      setShareStatus("共有できませんでした");
    }
  }

  const first = `${month}-01`;
  const days: string[] = [];
  for (let d = first; d.startsWith(month); d = addDays(d, 1)) days.push(d);
  const leading = (new Date(`${first}T00:00:00Z`).getUTCDay() + 6) % 7;
  const names = new Map(data?.medications.map((m) => [m.id, m.name]));
  const selectedDoses = byDate.get(selected) ?? [];

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/medications"
          className="text-sm text-rose-med-dark print:hidden"
        >
          ← 服薬
        </Link>
        <h1 className="text-2xl font-bold text-rose-med-dark mt-2">
          服薬の履歴
        </h1>
      </div>

      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          size="icon"
          className="print:hidden"
          aria-label="前の月"
          onClick={() => move(addDays(first, -1).slice(0, 7))}
        >
          <ChevronLeft className="h-5 w-5" aria-hidden />
        </Button>
        <h2 className="font-semibold" aria-live="polite">
          {monthTitle(month)}
        </h2>
        <Button
          variant="ghost"
          size="icon"
          className="print:hidden"
          aria-label="次の月"
          disabled={month >= thisMonth}
          onClick={() => move(addDays(days[days.length - 1], 1).slice(0, 7))}
        >
          <ChevronRight className="h-5 w-5" aria-hidden />
        </Button>
      </div>

      {error && (
        <p role="alert" className="text-sm text-amber-700 bg-amber-50 p-3 rounded-lg">
          読み込めませんでした。通信状況を確認して、画面を開き直してください。
        </p>
      )}
      {!data && !error && (
        <p className="text-muted text-center">読み込み中...</p>
      )}

      {data && (
        <>
          <p className="text-center text-sm">{summaryText(data.summary)}</p>

          <div>
            <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted">
              {WEEKDAYS.map((w) => (
                <span key={w.value}>{w.label}</span>
              ))}
            </div>
            <div className="mt-1 grid grid-cols-7 gap-1">
              {Array.from({ length: leading }, (_, i) => (
                <span key={i} />
              ))}
              {days.map((date) => {
                const mark = dayMark(byDate.get(date) ?? []);
                return (
                  <button
                    key={date}
                    type="button"
                    aria-pressed={selected === date}
                    aria-label={`${formatDateJa(date)} ${mark?.label ?? "記録なし"}`}
                    onClick={() => setSelected(date)}
                    className={cn(
                      "flex h-12 flex-col items-center justify-center rounded-xl text-sm",
                      mark?.style ?? "text-muted",
                      date === today && "font-bold underline",
                      selected === date &&
                        "ring-2 ring-rose-med-dark print:ring-0"
                    )}
                  >
                    {Number(date.slice(8))}
                    <span className="text-xs leading-none" aria-hidden>
                      {mark?.symbol ?? "·"}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-center text-xs text-muted">
              ✓ すべて服用　△ 一部服用　× 服用なし
            </p>
          </div>

          <Card className="print:hidden">
            <h3 className="font-semibold">{formatDateJa(selected)}</h3>
            {selectedDoses.length === 0 ? (
              <p className="mt-2 text-sm text-muted">飲む予定はありません</p>
            ) : (
              <ul className="mt-2 divide-y divide-border text-sm">
                {selectedDoses.map((d) => (
                  <li
                    key={`${d.medicationId}-${d.time}`}
                    className="flex justify-between gap-2 py-2"
                  >
                    <span>
                      {d.time} {names.get(d.medicationId)}
                    </span>
                    <span
                      className={cn(
                        "shrink-0",
                        d.status === "taken" ? "text-emerald-700" : "text-muted"
                      )}
                    >
                      {d.takenAt &&
                        `${formatTokyo(new Date(d.takenAt), "HH:mm")} `}
                      {STATUS_LABEL[d.status]}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          {data.medications.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-semibold">薬ごとの記録</h2>
              {data.medications.map((m) => (
                <Card key={m.id} className="break-inside-avoid text-sm">
                  <p className="font-medium">
                    {m.name}
                    <span className="ml-2 font-normal text-muted">
                      {m.dosage}
                    </span>
                  </p>
                  <p className="text-muted">
                    現在の予定: {m.schedule} · {m.times.join("、")}
                  </p>
                  <p className="mt-1">{summaryText(m.summary)}</p>
                </Card>
              ))}
              <p className="text-xs text-muted">
                「記録なし」はアプリに記録がない回数で、飲み忘れとは限りません。
              </p>
              <div className="grid grid-cols-2 gap-2 print:hidden">
                <Button variant="outline" onClick={() => share(data)}>
                  <Share2 className="mr-2 h-4 w-4" aria-hidden />
                  共有する
                </Button>
                <Button variant="outline" onClick={() => window.print()}>
                  <Printer className="mr-2 h-4 w-4" aria-hidden />
                  印刷・PDF
                </Button>
              </div>
              {shareStatus && (
                <p role="status" className="text-center text-sm print:hidden">
                  {shareStatus}
                </p>
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
}
