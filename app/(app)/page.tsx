"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BlisterSheet } from "@/components/home/BlisterSheet";
import { PushSetup } from "@/components/PushSetup";
import { cn } from "@/lib/utils";
import {
  Check,
  ChevronRight,
  Hospital,
  Phone,
  Settings,
  Sparkles,
} from "lucide-react";

type TimelineItem = {
  type: string;
  time: string;
  title: string;
  subtitle?: string;
  status: string;
  medicationId?: string;
};

type DashboardData = {
  date: string;
  summary: {
    totalWater: number;
    goalMl: number;
    totalCalories: number;
    medCount: number;
  };
  timeline: { period: string; label: string; items: TimelineItem[] }[];
};

function headline(doses: TimelineItem[], medCount: number) {
  const late = doses.filter((d) => d.status === "overdue");
  if (late.length > 0) return `まだ記録のない薬が${late.length}件あります`;
  const next = doses.find((d) => d.status === "pending");
  if (next) return `次は${next.time}、${next.title}`;
  if (doses.length > 0) return "今日の薬はすべて記録しました";
  return medCount > 0 ? "今日は飲む薬がありません" : "飲んでいる薬を登録しましょう";
}

const STATUS: Record<string, { label: string; className: string }> = {
  done: { label: "完了", className: "text-emerald-nut-dark" },
  overdue: { label: "未記録", className: "font-semibold text-amber-800" },
  skipped: { label: "飲まない", className: "text-muted" },
  pending: { label: "予定", className: "text-muted" },
};

export default function HomePage() {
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

  if (!data) {
    return (
      <p className="text-muted text-center py-12">
        {failed
          ? "読み込めませんでした。通信状況を確認して、開き直してください。"
          : "読み込み中..."}
      </p>
    );
  }

  const s = data.summary;
  const items = data.timeline.flatMap((block) => block.items);
  const doses = items.filter((i) => i.type === "medication");
  const hasOpenDose = doses.some(
    (d) => d.status === "overdue" || d.status === "pending"
  );
  const waterPct = Math.min(100, (s.totalWater / (s.goalMl || 1)) * 100);
  const date = new Intl.DateTimeFormat("ja-JP", {
    month: "long",
    day: "numeric",
    weekday: "long",
    timeZone: "Asia/Tokyo",
  }).format(new Date(`${data.date}T12:00:00+09:00`));

  return (
    <div className="space-y-5">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{date}</h1>
        <Link
          href="/settings"
          aria-label="設定"
          className="-mr-2 flex h-11 w-11 items-center justify-center rounded-full text-muted"
        >
          <Settings className="h-5 w-5" aria-hidden />
        </Link>
      </header>

      {s.medCount > 0 && <PushSetup hideWhenOn />}

      <section
        aria-label="今日の薬"
        className="rounded-3xl border border-foil-dark bg-gradient-to-br from-[#e6edf1] via-foil to-[#cbd7df] p-5"
      >
        <h2 className="text-xl font-bold leading-snug">
          {headline(doses, s.medCount)}
        </h2>
        {doses.length > 0 && (
          <div className="mt-4">
            <BlisterSheet doses={doses} />
          </div>
        )}
        <Link
          href="/medications"
          className={cn(
            "mt-5 flex h-12 items-center justify-center rounded-full font-medium transition active:scale-[0.97]",
            hasOpenDose || s.medCount === 0
              ? "bg-rose-med-dark text-white"
              : "bg-white/70 text-foreground"
          )}
        >
          {s.medCount === 0
            ? "薬を登録する"
            : hasOpenDose
              ? "服薬を記録する"
              : "薬の一覧を見る"}
        </Link>
      </section>

      <div className="grid grid-cols-2 gap-3">
        <Link
          href="/hydration"
          className="relative overflow-hidden rounded-2xl border border-border bg-surface-elevated p-4"
        >
          <span
            aria-hidden
            className="absolute inset-x-0 bottom-0 bg-water/25 transition-[height] duration-700"
            style={{ height: `${waterPct}%` }}
          />
          <span className="relative block text-sm text-water-dark">水分</span>
          <span className="relative mt-1 block font-display text-2xl font-bold">
            {s.totalWater}
            <span className="text-sm font-normal"> ml</span>
          </span>
          <span className="relative block text-xs">目標 {s.goalMl} ml</span>
        </Link>
        <Link
          href="/diet"
          className="rounded-2xl border border-border bg-surface-elevated p-4"
        >
          <span className="block text-sm text-emerald-nut-dark">食事</span>
          <span className="mt-1 block font-display text-2xl font-bold">
            {s.totalCalories}
            <span className="text-sm font-normal"> kcal</span>
          </span>
          <span className="block text-xs text-muted">今日の合計</span>
        </Link>
      </div>

      <nav aria-label="困ったとき" className="grid grid-cols-2 gap-3">
        <Link
          href="/hospitals"
          className="flex min-h-14 items-center gap-2 rounded-2xl bg-foreground px-4 text-sm font-medium text-white"
        >
          <Hospital className="h-5 w-5 shrink-0" aria-hidden />
          近くの病院
        </Link>
        <Link
          href="/emergency"
          className="flex min-h-14 items-center gap-2 rounded-2xl bg-alarm px-4 text-sm font-medium text-white"
        >
          <Phone className="h-5 w-5 shrink-0" aria-hidden />
          緊急の電話番号
        </Link>
      </nav>

      <section>
        <h2 className="text-lg font-bold">今日のスケジュール</h2>
        {items.length === 0 ? (
          <p className="mt-2 text-sm text-muted">
            薬や食事を記録すると、ここに時間順で並びます。
          </p>
        ) : (
          data.timeline
            .filter((block) => block.items.length > 0)
            .map((block) => (
              <div key={block.period} className="mt-3">
                <h3 className="text-sm text-muted">{block.label}</h3>
                <ul className="mt-1 divide-y divide-border rounded-2xl border border-border bg-surface-elevated px-4">
                  {block.items.map((item, i) => (
                    <li key={i} className="flex items-center gap-3 py-3">
                      <span className="w-12 text-sm">{item.time}</span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">{item.title}</p>
                        {item.subtitle && (
                          <p className="text-xs text-muted">{item.subtitle}</p>
                        )}
                      </div>
                      <span
                        className={cn(
                          "flex shrink-0 items-center gap-1 text-xs",
                          STATUS[item.status]?.className
                        )}
                      >
                        {item.status === "done" && (
                          <Check className="h-4 w-4" aria-hidden />
                        )}
                        {STATUS[item.status]?.label}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))
        )}
      </section>

      <Link
        href="/ai/ai-report"
        className="flex min-h-14 items-center gap-3 rounded-2xl border border-border bg-surface-elevated px-4"
      >
        <Sparkles className="h-5 w-5 text-violet-ai-dark" aria-hidden />
        <span className="flex-1 text-sm font-medium">AI栄養レポート</span>
        <ChevronRight className="h-4 w-4 text-muted" aria-hidden />
      </Link>
    </div>
  );
}
