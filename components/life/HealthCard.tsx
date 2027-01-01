"use client";

import Link from "next/link";
import { ChevronRight, HeartPulse } from "lucide-react";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { medHeadline, todaysDoses, type DashboardData } from "@/lib/use-dashboard";
import { cn } from "@/lib/utils";

/** Medicine, water and food in one card; the details are on the health page. */
export function HealthCard({ data }: { data: DashboardData }) {
  const { t } = useLocale();
  const { summary } = data;
  const doses = todaysDoses(data);
  const late = doses.some((d) => d.status === "overdue");
  return (
    <Link
      href={late ? "/medications" : "/health"}
      className={cn(
        "block rounded-2xl border p-4",
        late ? "border-amber-700 bg-amber-50" : "border-border bg-surface-elevated"
      )}
    >
      <h2 className="flex items-center gap-2 text-sm font-bold text-rose-med-dark">
        <HeartPulse className="h-5 w-5" aria-hidden />
        <span className="flex-1">{t.modules.health}</span>
        <ChevronRight className="h-4 w-4 text-muted" aria-hidden />
      </h2>
      <p className={cn("mt-2 text-lg font-bold", late && "text-amber-800")}>
        {summary.medCount > 0
          ? medHeadline(doses, summary.medCount, t.health)
          : t.health.noMeds}
      </p>
      <p className="mt-1 text-sm">
        {t.health.water} {summary.totalWater}/{summary.goalMl} ml ・ {t.health.meals}{" "}
        {summary.totalCalories} kcal
      </p>
    </Link>
  );
}
