"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SlidersHorizontal } from "lucide-react";
import { useAccount } from "@/components/AccountGuard";
import { Deadlines } from "@/components/life/Deadlines";
import { HealthCard } from "@/components/life/HealthCard";
import { HelpLinks } from "@/components/life/HelpLinks";
import { ModuleCard } from "@/components/life/ModuleCards";
import { WarningBanner } from "@/components/life/Warnings";
import { WeatherLine } from "@/components/life/WeatherLine";
import { SnapLink } from "@/components/snap/SnapLink";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { suggestModules, type ModuleId } from "@/lib/profile";
import { todaysDoses, useDashboard } from "@/lib/use-dashboard";
import { useProfile } from "@/lib/use-profile";

export default function TodayPage() {
  const router = useRouter();
  const account = useAccount();
  const { t, locale } = useLocale();
  const { profile, failed } = useProfile();
  const { data, failed: healthFailed } = useDashboard();
  const [question, setQuestion] = useState("");

  // Only from here: a reminder that opens the medicine page must not be held up.
  const isNew = account?.onboarded === false;
  useEffect(() => {
    if (isNew) router.replace("/welcome");
  }, [isNew, router]);

  if (isNew || !profile) {
    return (
      <p className="py-12 text-center text-muted">{failed ? t.loadFailed : t.loading}</p>
    );
  }

  const chosen = profile.modules.length > 0 ? profile.modules : suggestModules(profile);
  const late = !!data && todaysDoses(data).some((d) => d.status === "overdue");
  // A missed dose comes first, even for someone who hid the health card.
  const modules: ModuleId[] = late
    ? ["health", ...chosen.filter((m) => m !== "health")]
    : chosen;

  const date = new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "ja-JP", {
    month: "long",
    day: "numeric",
    weekday: "long",
    timeZone: "Asia/Tokyo",
  }).format(new Date());

  return (
    <div className="space-y-4">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold first-letter:uppercase">{date}</h1>
        {profile.prefecture && <WeatherLine prefecture={profile.prefecture} />}
      </header>
      {profile.prefecture && <WarningBanner />}
      <SnapLink />

      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!question.trim()) return;
          router.push(`/ai/chat?${new URLSearchParams({ q: question.trim() })}`);
        }}
      >
        <Input
          aria-label={t.home.ask}
          placeholder={t.home.askPlaceholder}
          maxLength={2000}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
        <Button type="submit" variant="violet" className="shrink-0">
          {t.home.ask}
        </Button>
      </form>

      <Deadlines />
      {healthFailed && !data && (
        <p role="alert" className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-800">
          {t.modules.health}: {t.loadFailed}
        </p>
      )}
      {modules.map((id) =>
        id === "health" ? (
          data && <HealthCard key={id} data={data} />
        ) : (
          <ModuleCard key={id} id={id} profile={profile} />
        )
      )}

      <HelpLinks />

      <Link
        href="/me"
        className="flex min-h-11 items-center justify-center gap-2 text-sm text-muted"
      >
        <SlidersHorizontal className="h-4 w-4" aria-hidden />
        {t.home.customize}
      </Link>
    </div>
  );
}
