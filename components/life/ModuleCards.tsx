"use client";

import Link from "next/link";
import {
  BookOpen,
  ChevronRight,
  ExternalLink,
  MapPin,
  TrainFront,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import { NextGarbage } from "@/components/life/NextGarbage";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import {
  mapsSearchUrl,
  minutesUntil,
  PREFECTURE_LABEL,
  stationName,
  tagLabel,
  transitUrl,
  webSearchUrl,
  type ModuleId,
  type Profile,
} from "@/lib/profile";
import { useGarbage } from "@/lib/use-area";
import { useSkillProgress } from "@/lib/use-skill-progress";
import { upcoming, useTokyoNow, useTrips } from "@/lib/use-trips";
import { cn } from "@/lib/utils";

export type LifeModule = Exclude<ModuleId, "health">;

const LOOK: Record<LifeModule, { icon: LucideIcon; color: string }> = {
  transit: { icon: TrainFront, color: "text-water-dark" },
  dining: { icon: UtensilsCrossed, color: "text-emerald-nut-dark" },
  skills: { icon: BookOpen, color: "text-violet-ai-dark" },
  area: { icon: MapPin, color: "text-rose-med-dark" },
};

const pill =
  "inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border px-4 text-sm font-medium transition active:scale-[0.97]";

export const askUrl = (question: string) => `/ai/chat?${new URLSearchParams({ q: question })}`;

function Out({
  href,
  strong,
  children,
}: {
  href: string;
  strong?: boolean;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(pill, strong && "border-foreground bg-foreground text-white")}
    >
      {children}
      <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden />
    </a>
  );
}

function Missing({ text }: { text: string }) {
  const { t } = useLocale();
  return (
    <>
      <p className="text-sm text-muted">{text}</p>
      <Link href="/me" className={cn(pill, "mt-3")}>
        {t.addInfo}
      </Link>
    </>
  );
}

function Transit({ profile }: { profile: Profile }) {
  const { t } = useLocale();
  const now = useTokyoNow();
  const { trips } = useTrips();

  const { homeStation: home, workStation: work, leaveHomeAt } = profile;
  const next = trips && upcoming(trips, now)[0];
  if (!next && (!home || !work)) return <Missing text={t.transit.missing} />;

  const left = leaveHomeAt ? minutesUntil(now.time, leaveHomeAt) : null;
  const links = next
    ? [
        {
          label: `${next.trip.from} → ${next.trip.to}`,
          href: transitUrl(next.trip.from, next.trip.to),
        },
      ]
    : [
        { label: t.transit.toWork, href: transitUrl(home!, work!) },
        { label: t.transit.toHome, href: transitUrl(work!, home!) },
      ];
  // Without a saved train, the way home is the likelier one after noon.
  if (now.time >= "12:00") links.reverse();
  return (
    <>
      <p className="break-words text-lg font-bold">
        {next
          ? `${next.trip.trainAt} ${next.trip.from} → ${next.trip.to}`
          : `${home} ⇄ ${work}`}
      </p>
      {next ? (
        <p className="text-sm">
          {next.leave.minutes < 12 * 60
            ? t.transit.leaveIn(next.leave.minutes)
            : t.transit.leaveAt(next.leave.time)}
        </p>
      ) : (
        leaveHomeAt && (
          <p className="text-sm">
            {left !== null ? t.transit.leaveIn(left) : t.transit.leaveAt(leaveHomeAt)}
          </p>
        )
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        {links.map((link, i) => (
          <Out key={link.label} href={link.href} strong={i === 0}>
            {next ? t.dining.map : link.label}
          </Out>
        ))}
        <Link href="/life/transit" className={pill}>
          {t.transit.trips}
        </Link>
      </div>
      <p className="mt-2 text-xs text-muted">{t.transit.note}</p>
    </>
  );
}

function Dining({ profile }: { profile: Profile }) {
  const { t, locale } = useLocale();
  const prefecture = profile.prefecture ? PREFECTURE_LABEL[profile.prefecture].ja : "";
  const places = [profile.homeStation, profile.workStation]
    .filter((s): s is string => !!s)
    .map((s) => ({ name: s, query: stationName(s) }));
  if (places.length === 0 && (profile.city || prefecture)) {
    places.push({
      name: profile.city ?? PREFECTURE_LABEL[profile.prefecture!][locale],
      query: `${prefecture} ${profile.city ?? ""}`.trim(),
    });
  }
  if (places.length === 0) return <Missing text={t.dining.missing} />;
  // Japanese names find more places on the map than translated ones.
  const foods = profile.likes.length > 0 ? profile.likes.slice(0, 4) : [null];
  return (
    <>
      {places.map((place) => (
        <div key={place.name} className="mb-3">
          <p className="text-sm">{t.dining.near(place.name)}</p>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {foods.map((food) => (
              <Out
                key={food ?? ""}
                href={mapsSearchUrl(
                  `${food ? tagLabel("likes", food, "ja") : "レストラン"} ${place.query}`
                )}
              >
                {food ? tagLabel("likes", food, locale) : t.dining.any}
              </Out>
            ))}
          </div>
        </div>
      ))}
      <div className="flex flex-wrap gap-2">
        <Link href="/life/dining" className={pill}>
          {t.dining.saved}
        </Link>
        <Link href={askUrl(t.dining.suggestPrompt)} className={pill}>
          {t.dining.suggest}
        </Link>
      </div>
      {profile.avoids.length > 0 && (
        <p className="mt-2 text-xs text-muted">
          {t.dining.avoid(
            profile.avoids.map((a) => tagLabel("avoids", a, locale)).join(", ")
          )}
        </p>
      )}
    </>
  );
}

function Skills({ profile }: { profile: Profile }) {
  const { t, locale } = useLocale();
  const { progress } = useSkillProgress();
  if (profile.skills.length === 0) return <Missing text={t.skills.missing} />;
  return (
    <Link href="/life/skills" className="flex items-center gap-3">
      <span className="min-w-0 flex-1">
        <span className="block text-lg font-bold">
          {progress ? t.skills.streak(progress.streak) : t.loading}
        </span>
        <span className="block break-words text-sm">
          {profile.skills.map((s) => tagLabel("skills", s, locale)).join(", ")}
        </span>
      </span>
      <ChevronRight className="h-4 w-4 shrink-0 text-muted" aria-hidden />
    </Link>
  );
}

function Area({ profile }: { profile: Profile }) {
  const { t, locale } = useLocale();
  const { garbage } = useGarbage();
  const { today } = useTokyoNow();
  const { prefecture, city } = profile;
  const hasGarbage = !!garbage && garbage.length > 0;
  const place = `${prefecture ? PREFECTURE_LABEL[prefecture].ja : ""} ${city ?? ""}`.trim();
  return (
    <>
      {!city && !hasGarbage && <p className="text-sm text-muted">{t.area.missing}</p>}
      {city && (
        <p className="break-words text-lg font-bold">
          {prefecture && locale === "ja" ? PREFECTURE_LABEL[prefecture].ja : ""}
          {city}
          {prefecture && locale === "vi" ? `, ${PREFECTURE_LABEL[prefecture].vi}` : ""}
        </p>
      )}
      {hasGarbage && (
        <div className="mt-2">
          <NextGarbage garbage={garbage} today={today} days={2} />
        </div>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <Link href="/life/area" className={cn(pill, "border-foreground bg-foreground text-white")}>
          {t.area.open}
        </Link>
        {city ? (
          <Out href={webSearchUrl(`${place} 役所 外国人相談 窓口`)}>{t.area.office}</Out>
        ) : (
          <Link href="/me" className={pill}>
            {t.addInfo}
          </Link>
        )}
      </div>
    </>
  );
}

const BODY: Record<LifeModule, React.ComponentType<{ profile: Profile }>> = {
  transit: Transit,
  dining: Dining,
  skills: Skills,
  area: Area,
};

export function ModuleCard({ id, profile }: { id: LifeModule; profile: Profile }) {
  const { t } = useLocale();
  const { icon: Icon, color } = LOOK[id];
  const Body = BODY[id];
  return (
    <section
      aria-labelledby={`module-${id}`}
      className="rounded-2xl border border-border bg-surface-elevated p-4"
    >
      <h2
        id={`module-${id}`}
        className={cn("mb-2 flex items-center gap-2 text-sm font-bold", color)}
      >
        <Icon className="h-5 w-5" aria-hidden />
        {t.modules[id]}
      </h2>
      <Body profile={profile} />
    </section>
  );
}
