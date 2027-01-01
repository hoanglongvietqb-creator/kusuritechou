"use client";

import { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { askUrl } from "@/components/life/ModuleCards";
import { Card } from "@/components/ui/card";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { tagLabel } from "@/lib/profile";
import { useProfile } from "@/lib/use-profile";
import { useSkillProgress } from "@/lib/use-skill-progress";
import { cn } from "@/lib/utils";

export default function SkillsPage() {
  const { t, locale } = useLocale();
  const { profile, failed: profileFailed } = useProfile();
  const { progress, failed, mark } = useSkillProgress();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  if (!profile || !progress) {
    return (
      <p className="py-12 text-center text-muted">
        {failed || profileFailed ? t.loadFailed : t.loading}
      </p>
    );
  }

  async function toggle(skill: string, done: boolean) {
    setBusy(true);
    setError(false);
    try {
      await mark(skill, done);
    } catch {
      setError(true);
    }
    setBusy(false);
  }

  const weekday = new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "ja-JP", {
    weekday: "narrow",
    timeZone: "UTC",
  });

  return (
    <div className="space-y-5">
      <div>
        <Link href="/life" className="text-sm text-muted">
          ← {t.nav.life}
        </Link>
        <h1 className="mt-2 text-2xl font-bold">{t.modules.skills}</h1>
      </div>

      <Card>
        <p role="status" className="text-xl font-bold">
          {t.skills.streak(progress.streak)}
        </p>
        <ol aria-label={t.skills.week} className="mt-3 grid grid-cols-7 gap-1">
          {progress.week.map(({ day, done }) => (
            <li key={day} className="text-center text-xs">
              <span aria-hidden>{weekday.format(new Date(`${day}T00:00:00Z`))}</span>
              <span
                className={cn(
                  "mx-auto mt-1 flex h-8 w-8 items-center justify-center rounded-full",
                  done ? "bg-violet-ai-dark text-white" : "border border-border"
                )}
              >
                {done && <Check className="h-4 w-4" aria-hidden />}
                <span className="sr-only">
                  {day} {done ? t.skills.practised : t.skills.notPractised}
                </span>
              </span>
            </li>
          ))}
        </ol>
      </Card>

      {error && (
        <p role="alert" className="text-sm text-red-700">
          {t.saveFailed}
        </p>
      )}

      {profile.skills.length === 0 && (
        <p className="text-sm text-muted">{t.skills.missing}</p>
      )}
      <ul className="space-y-3">
        {profile.skills.map((skill) => {
          const name = tagLabel("skills", skill, locale);
          const done = progress.doneToday.includes(skill);
          return (
            <li key={skill}>
              <Card>
                <h2 className="break-words font-bold">{name}</h2>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                  <Link
                    href={askUrl(t.skills.prompt(name))}
                    className="inline-flex min-h-11 items-center rounded-full bg-violet-ai-dark px-4 text-sm font-medium text-white"
                  >
                    {t.skills.start}
                  </Link>
                  <label className="flex min-h-11 items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      aria-label={`${name}: ${t.skills.done}`}
                      className="h-5 w-5 accent-foreground"
                      checked={done}
                      disabled={busy}
                      onChange={() => toggle(skill, !done)}
                    />
                    {t.skills.done}
                  </label>
                </div>
              </Card>
            </li>
          );
        })}
      </ul>
      <Link href="/me" className="flex min-h-11 items-center justify-center text-sm text-muted">
        {t.skills.edit}
      </Link>
    </div>
  );
}
