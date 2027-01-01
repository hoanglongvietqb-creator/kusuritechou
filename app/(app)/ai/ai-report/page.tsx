"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ReportTabs } from "@/components/ai/ReportTabs";
import type { AiPeriodReportResult, AiReportResult } from "@/lib/db/schema";
import Link from "next/link";
import { useTr } from "@/lib/i18n/use-tr";

type ReportScope = "day" | "week" | "month";

export default function AiReportPage() {
  const { tr } = useTr();
  const [scope, setScope] = useState<ReportScope>("day");
  const [result, setResult] = useState<AiReportResult | AiPeriodReportResult | null>(
    null
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasData, setHasData] = useState(true);
  const [geminiConfigured, setGeminiConfigured] = useState(true);

  useEffect(() => {
    setResult(null);
    setError("");
    const url =
      scope === "day"
        ? "/api/ai/analyze"
        : `/api/ai/analyze-period?range=${scope}`;
    fetch(url)
      .then((r) => r.json())
      .then((d) => {
        if (d.result) setResult(d.result);
        if (typeof d.hasData === "boolean") setHasData(d.hasData);
        if (typeof d.geminiConfigured === "boolean") {
          setGeminiConfigured(d.geminiConfigured);
        }
      })
      .catch(() => {});
  }, [scope]);

  async function analyze(force = false) {
    setLoading(true);
    setError("");
    try {
      const url =
        scope === "day" ? "/api/ai/analyze" : "/api/ai/analyze-period";
      const body =
        scope === "day"
          ? { force }
          : { force, range: scope };

      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(tr(data.error ?? "分析に失敗しました"));
      setResult(data.result);
    } catch (e) {
      setError(e instanceof Error ? tr(e.message) : tr("エラー"));
    } finally {
      setLoading(false);
    }
  }

  const scopeLabel =
    scope === "day" ? tr("本日") : scope === "week" ? tr("週間") : tr("月間");

  return (
    <div className="space-y-6">
      <div>
        <Link href="/health" className="text-sm text-violet-ai-dark">
          {tr("← 健康")}
        </Link>
        <h1 className="text-2xl font-bold text-violet-ai-dark mt-2">
          {tr("AI栄養レポート")}
        </h1>
      </div>

      <div className="flex gap-2 rounded-xl bg-violet-100 p-1">
        {(
          [
            ["day", tr("今日")],
            ["week", tr("週間")],
            ["month", tr("月間")],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setScope(key)}
            className={`flex-1 rounded-lg py-2 text-sm font-medium transition-colors ${
              scope === key
                ? "bg-white text-violet-ai-dark shadow-sm"
                : "text-muted"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {!geminiConfigured && (
        <p className="text-sm text-amber-700 bg-amber-50 rounded-xl p-3">
          {tr("GEMINI_API_KEY が未設定です。Vercelの環境変数にキーを追加して再デプロイしてください。")}
        </p>
      )}

      <div className="flex gap-2">
        <Button
          variant="violet"
          className="flex-1"
          disabled={loading || !geminiConfigured}
          onClick={() => analyze(false)}
        >
          {loading ? tr("分析中...") : tr("{0}の分析を開始", scopeLabel)}
        </Button>
        {result && (
          <Button variant="outline" disabled={loading} onClick={() => analyze(true)}>
            {tr("再分析")}
          </Button>
        )}
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {result ? (
        <ReportTabs result={result} showPeriodTabs={scope !== "day"} />
      ) : (
        !loading && (
          <p className="text-sm text-muted text-center py-8">
            {hasData
              ? tr("{0}のデータを記録してから分析を開始してください", scopeLabel)
              : tr("まだ{0}の記録がありません。水分・食事・服薬を記録してください", scopeLabel)}
          </p>
        )
      )}
    </div>
  );
}
