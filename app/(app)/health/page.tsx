"use client";

import Link from "next/link";
import { BlisterSheet } from "@/components/home/BlisterSheet";
import { HelpLinks } from "@/components/life/HelpLinks";
import { PushSetup } from "@/components/PushSetup";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { medHeadline, todaysDoses, useDashboard } from "@/lib/use-dashboard";
import { cn } from "@/lib/utils";
import { Check, ChevronRight, Sparkles } from "lucide-react";

const STATUS_CLASS = {
  done: "text-emerald-nut-dark",
  overdue: "font-semibold text-amber-800",
  skipped: "text-muted",
  pending: "text-muted",
};

export default function HealthPage() {
  const { t } = useLocale();
  const { data, failed } = useDashboard();

  if (!data) {
    return (
      <p className="text-muted text-center py-12">
        {failed ? t.loadFailed : t.loading}
      </p>
    );
  }

  const s = data.summary;
  const items = data.timeline.flatMap((block) => block.items);
  const doses = todaysDoses(data);
  const hasOpenDose = doses.some(
    (d) => d.status === "overdue" || d.status === "pending"
  );
  const waterPct = Math.min(100, (s.totalWater / (s.goalMl || 1)) * 100);
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">{t.health.title}</h1>

      {s.medCount > 0 && <PushSetup hideWhenOn />}

      <section
        aria-label={t.health.todayMeds}
        className="rounded-3xl border border-foil-dark bg-gradient-to-br from-[#e6edf1] via-foil to-[#cbd7df] p-5"
      >
        <h2 className="text-xl font-bold leading-snug">
          {medHeadline(doses, s.medCount, t.health)}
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
            ? t.health.registerButton
            : hasOpenDose
              ? t.health.record
              : t.health.list}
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
          <span className="relative block text-sm text-water-dark">{t.health.water}</span>
          <span className="relative mt-1 block font-display text-2xl font-bold">
            {s.totalWater}
            <span className="text-sm font-normal"> ml</span>
          </span>
          <span className="relative block text-xs">{t.health.goal(s.goalMl)}</span>
        </Link>
        <Link
          href="/diet"
          className="rounded-2xl border border-border bg-surface-elevated p-4"
        >
          <span className="block text-sm text-emerald-nut-dark">{t.health.meals}</span>
          <span className="mt-1 block font-display text-2xl font-bold">
            {s.totalCalories}
            <span className="text-sm font-normal"> kcal</span>
          </span>
          <span className="block text-xs text-muted">{t.health.total}</span>
        </Link>
      </div>

      <HelpLinks />

      <section>
        <h2 className="text-lg font-bold">{t.health.schedule}</h2>
        {items.length === 0 ? (
          <p className="mt-2 text-sm text-muted">
            {t.health.empty}
          </p>
        ) : (
          data.timeline
            .filter((block) => block.items.length > 0)
            .map((block) => (
              <div key={block.period} className="mt-3">
                <h3 className="text-sm text-muted">{t.health.periods[block.period]}</h3>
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
                          STATUS_CLASS[item.status]
                        )}
                      >
                        {item.status === "done" && (
                          <Check className="h-4 w-4" aria-hidden />
                        )}
                        {t.health.status[item.status]}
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
        <span className="flex-1 text-sm font-medium">{t.health.report}</span>
        <ChevronRight className="h-4 w-4 text-muted" aria-hidden />
      </Link>
    </div>
  );
}
