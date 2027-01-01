"use client";

import Link from "next/link";
import { ExternalLink, TriangleAlert } from "lucide-react";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import type { Prefecture } from "@/lib/profile";
import { useWarnings } from "@/lib/use-area";
import { cn } from "@/lib/utils";
import { levelOf, officialWarningsUrl, SERIOUS, warningLabel } from "@/lib/warning-labels";

/** An unknown kind is treated as serious. */
const isSerious = (code: string) => levelOf(code) === 0 || levelOf(code) >= SERIOUS;

const look = (code: string) =>
  levelOf(code) >= 4
    ? "bg-purple-900 text-white"
    : isSerious(code)
      ? "bg-red-700 text-white"
      : "bg-amber-100 text-amber-900";

function Official({ prefecture }: { prefecture: Prefecture }) {
  const { t } = useLocale();
  return (
    <a
      href={officialWarningsUrl(prefecture)}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium underline"
    >
      {t.warnings.official}
      <ExternalLink className="h-3.5 w-3.5" aria-hidden />
    </a>
  );
}

/** On the home screen: only what is serious, and nothing when it is not known. */
export function WarningBanner() {
  const { t, locale } = useLocale();
  const state = useWarnings();
  if (!state?.warnings) return null;
  const areas = state.warnings.areas
    .map((a) => ({ ...a, codes: a.codes.filter(isSerious) }))
    .filter((a) => a.codes.length > 0);
  if (areas.length === 0) return null;
  const urgent = areas.some((a) => a.codes.some((c) => levelOf(c) >= 4));
  return (
    <Link
      href="/life/area"
      role="alert"
      className={cn("flex gap-3 rounded-2xl p-4", urgent ? "bg-purple-900 text-white" : "bg-red-700 text-white")}
    >
      <TriangleAlert className="h-6 w-6 shrink-0" aria-hidden />
      <span className="min-w-0">
        {areas.map((a) => (
          <span key={a.region?.ja ?? ""} className="block font-bold">
            {(a.region?.[locale] ?? state.warnings!.city) + ": "}
            {a.codes.map((c) => warningLabel(c, locale)).join(", ")}
          </span>
        ))}
        {urgent && <span className="mt-1 block text-sm">{t.warnings.act}</span>}
      </span>
    </Link>
  );
}

export function WarningList() {
  const { t, locale } = useLocale();
  const state = useWarnings();
  if (!state) return <p className="text-sm text-muted">{t.loading}</p>;
  const { prefecture, warnings } = state;
  if (!warnings) {
    return prefecture ? (
      <>
        <p role="alert" className="text-sm font-medium text-amber-800">
          {t.warnings.failed}
        </p>
        <Official prefecture={prefecture} />
      </>
    ) : (
      <p className="text-sm text-muted">
        {t.warnings.missing}{" "}
        <Link href="/me" className="underline">
          {t.addInfo}
        </Link>
      </p>
    );
  }
  return (
    <>
      {warnings.areas.map((a) => (
        <div key={a.region?.ja ?? ""} className="mb-3">
          <p className="text-sm font-medium">{a.region?.[locale] ?? warnings.city}</p>
          {a.codes.length === 0 ? (
            <p className="text-sm text-muted">{t.warnings.none}</p>
          ) : (
            <ul className="mt-1.5 flex flex-wrap gap-2">
              {a.codes.map((c) => (
                <li key={c} className={cn("rounded-lg px-2.5 py-1 text-sm font-medium", look(c))}>
                  {warningLabel(c, locale)}
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
      {warnings.areas.some((a) => a.codes.some((c) => levelOf(c) >= 4)) && (
        <p className="mb-2 text-sm font-bold">{t.warnings.act}</p>
      )}
      {!warnings.city && (
        <p className="text-sm text-muted">
          {t.warnings.wide}{" "}
          <Link href="/me" className="underline">
            {t.addInfo}
          </Link>
        </p>
      )}
      {prefecture && <Official prefecture={prefecture} />}
      <p className="text-xs text-muted">{t.warnings.source}</p>
    </>
  );
}
