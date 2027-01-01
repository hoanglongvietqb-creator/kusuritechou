"use client";

import Link from "next/link";
import { CalendarClock, ExternalLink, Phone, TriangleAlert } from "lucide-react";
import { ReminderForm } from "@/components/snap/ReminderForm";
import { Card } from "@/components/ui/card";
import { garbageLabel, nextCollections } from "@/lib/garbage";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { garbageSearchUrl, tagLabel, type Profile } from "@/lib/profile";
import { staffPhrase, type Snap } from "@/lib/snap";
import { todayDateStringTokyo } from "@/lib/timezone";
import { useGarbage } from "@/lib/use-area";

function useDate() {
  const { locale } = useLocale();
  const format = new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "ja-JP", {
    dateStyle: "full",
    timeZone: "UTC",
  });
  return (day: string) => format.format(new Date(`${day}T00:00:00Z`));
}

function Garbage({ kind, profile }: { kind: string | null; profile: Profile }) {
  const { t, locale } = useLocale();
  const showDate = useDate();
  const { garbage } = useGarbage();
  // Five weeks reach every "2nd and 4th" kind of collection.
  const next =
    kind &&
    garbage &&
    nextCollections(garbage.filter((g) => g.kind === kind), todayDateStringTokyo(), 35)[0];
  return (
    <Card className="space-y-2">
      {kind && (
        <>
          <h3 className="text-sm text-muted">{t.snap.nextPickup(garbageLabel(kind, locale))}</h3>
          {next && <p className="text-lg font-bold first-letter:uppercase">{showDate(next.date)}</p>}
          {garbage && !next && (
            <p className="text-sm">
              {t.snap.noPickup}{" "}
              <Link href="/life/area" className="font-medium underline">
                {t.snap.addPickup}
              </Link>
            </p>
          )}
        </>
      )}
      <a
        href={garbageSearchUrl(profile)}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium underline"
      >
        {t.snap.cityRules}
        <ExternalLink className="h-3.5 w-3.5" aria-hidden />
      </a>
    </Card>
  );
}

function StaffCard({ avoids }: { avoids: string[] }) {
  const { t } = useLocale();
  return (
    <Card className="space-y-2 border-foreground">
      <h3 className="text-sm text-muted">{t.snap.staff}</h3>
      <p lang="ja" className="whitespace-pre-line text-xl font-bold leading-relaxed">
        {staffPhrase(avoids.map((a) => tagLabel("avoids", a, "ja")))}
      </p>
    </Card>
  );
}

export function SnapResult({ snap, profile }: { snap: Snap; profile: Profile }) {
  const { t, locale } = useLocale();
  const showDate = useDate();
  const isFood = snap.kind === "menu" || snap.kind === "product";
  const deadlines =
    snap.deadlines.length > 0 || snap.kind !== "document" || snap.suspicious
      ? snap.deadlines
      : [{ label: snap.title, text: "", date: null }];

  return (
    <div className="space-y-4">
      <div>
        <p className="text-sm text-muted">{t.snap.kinds[snap.kind]}</p>
        <h2 className="break-words text-xl font-bold">{snap.title}</h2>
        <p className="mt-2 whitespace-pre-line break-words">{snap.summary}</p>
      </div>

      {snap.suspicious && (
        <div className="space-y-3 rounded-2xl bg-red-50 p-4 text-red-900">
          <p className="flex gap-2 font-bold">
            <TriangleAlert className="h-5 w-5 shrink-0" aria-hidden />
            {t.snap.suspicious}
          </p>
          {(
            [
              ["188", t.snap.consumer],
              ["%239110", t.snap.police],
            ] as const
          ).map(([number, label]) => (
            <a
              key={number}
              href={`tel:${number}`}
              className="flex min-h-11 items-center gap-2 font-medium underline"
            >
              <Phone className="h-4 w-4 shrink-0" aria-hidden />
              {label}
            </a>
          ))}
        </div>
      )}

      {snap.caution && !snap.suspicious && (
        <p className="flex gap-2 rounded-2xl bg-amber-50 p-4 text-sm font-medium text-amber-900">
          <TriangleAlert className="h-5 w-5 shrink-0" aria-hidden />
          <span className="min-w-0 break-words">{snap.caution}</span>
        </p>
      )}

      {snap.amount && (
        <Card>
          <h3 className="text-sm text-muted">{t.snap.amount}</h3>
          <p className="text-2xl font-bold">{snap.amount}</p>
        </Card>
      )}

      {snap.steps.length > 0 && (
        <Card>
          <h3 className="font-bold">{t.snap.steps}</h3>
          <ol className="mt-2 list-decimal space-y-2 pl-5">
            {snap.steps.map((step, i) => (
              <li key={i} className="break-words">
                {step}
              </li>
            ))}
          </ol>
        </Card>
      )}

      {deadlines.map((d, i) => (
        <Card key={i} className="space-y-3">
          {d.text && (
            <div>
              <h3 className="flex items-center gap-1.5 text-sm text-muted">
                <CalendarClock className="h-4 w-4" aria-hidden />
                {t.snap.deadline}
              </h3>
              {d.date && (
                <p className="text-lg font-bold first-letter:uppercase">{showDate(d.date)}</p>
              )}
              <p className="text-sm text-muted">{t.snap.printed(d.text)}</p>
              {!d.date && <p className="text-sm font-medium text-amber-900">{t.snap.checkDate}</p>}
            </div>
          )}
          <ReminderForm title={d.label || snap.title} date={d.date} />
        </Card>
      ))}

      {snap.kind === "garbage" && <Garbage kind={snap.garbageKind} profile={profile} />}

      {isFood && profile.avoids.length > 0 && <StaffCard avoids={profile.avoids} />}

      {snap.items.length > 0 && (
        <Card>
          <h3 className="font-bold">{t.snap.items}</h3>
          {isFood && profile.avoids.length > 0 && (
            <p className="mt-1 text-sm text-amber-900">{t.snap.notSafe}</p>
          )}
          <ul className="divide-y divide-border">
            {snap.items.map((item, i) => (
              <li key={i} className="py-3">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="min-w-0 break-words font-medium">
                    {item.translated || item.original}
                  </p>
                  {item.price && <p className="shrink-0 text-sm">{item.price}</p>}
                </div>
                {item.translated && item.original !== item.translated && (
                  <p lang="ja" className="break-words text-sm text-muted">
                    {item.original}
                  </p>
                )}
                {item.note && <p className="break-words text-sm">{item.note}</p>}
                {item.avoids.length > 0 && (
                  <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-red-700">
                    <TriangleAlert className="h-4 w-4 shrink-0" aria-hidden />
                    {t.snap.mayContain(
                      item.avoids.map((a) => tagLabel("avoids", a, locale)).join(", ")
                    )}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
