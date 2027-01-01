"use client";

import { useState } from "react";
import Link from "next/link";
import { ExternalLink, Trash2 } from "lucide-react";
import { NextGarbage } from "@/components/life/NextGarbage";
import { WarningList } from "@/components/life/Warnings";
import { toggle, useWeekdayNames, WEEK, WeekdayPicker } from "@/components/life/WeekdayPicker";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { GARBAGE_KINDS, garbageLabel, type Garbage } from "@/lib/garbage";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { garbageSearchUrl } from "@/lib/profile";
import { useGarbage } from "@/lib/use-area";
import { useProfile } from "@/lib/use-profile";
import { useTokyoNow } from "@/lib/use-trips";
import { cn } from "@/lib/utils";

const OTHER = "other";

function GarbageForm({
  busy,
  onSave,
}: {
  busy: boolean;
  onSave: (garbage: Omit<Garbage, "id">) => Promise<boolean>;
}) {
  const { t, locale } = useLocale();
  const [kind, setKind] = useState("burnable");
  const [name, setName] = useState("");
  const [weekdays, setWeekdays] = useState<number[]>([]);
  const [weeks, setWeeks] = useState<number[]>([]);
  const [remind, setRemind] = useState(true);
  const pill = (on: boolean) =>
    cn(
      "min-h-11 rounded-full border px-4 text-sm",
      on ? "border-foreground bg-foreground text-white" : "border-border"
    );

  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        const saved = await onSave({
          kind: kind === OTHER ? name : kind,
          weekdays,
          weeks,
          remind,
        });
        if (saved) {
          setName("");
          setWeekdays([]);
          setWeeks([]);
        }
      }}
    >
      <label className="block text-sm font-medium">
        {t.garbage.kind}
        <select
          className="mt-1 h-11 w-full rounded-xl border border-border bg-surface-elevated px-3 text-base"
          value={kind}
          onChange={(e) => setKind(e.target.value)}
        >
          {Object.keys(GARBAGE_KINDS).map((k) => (
            <option key={k} value={k}>
              {garbageLabel(k, locale)}
              {locale === "vi" && ` (${garbageLabel(k, "ja")})`}
            </option>
          ))}
          <option value={OTHER}>{t.garbage.other}</option>
        </select>
      </label>
      {kind === OTHER && (
        <label className="block text-sm font-medium">
          {t.garbage.otherName}
          <Input
            className="mt-1"
            required
            maxLength={40}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
      )}
      <fieldset>
        <legend className="text-sm font-medium">{t.garbage.days}</legend>
        <WeekdayPicker value={weekdays} onChange={setWeekdays} />
      </fieldset>
      <fieldset>
        <legend className="text-sm font-medium">{t.garbage.weeks}</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={weeks.length === 0}
            className={pill(weeks.length === 0)}
            onClick={() => setWeeks([])}
          >
            {t.garbage.everyWeek}
          </button>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={weeks.includes(n)}
              className={pill(weeks.includes(n))}
              onClick={() => setWeeks(toggle(weeks, n))}
            >
              {t.garbage.week(n)}
            </button>
          ))}
        </div>
      </fieldset>
      <label className="flex min-h-11 items-center gap-3 text-sm">
        <input
          type="checkbox"
          className="h-5 w-5 accent-foreground"
          checked={remind}
          onChange={(e) => setRemind(e.target.checked)}
        />
        {t.garbage.remind}
      </label>
      <Button
        type="submit"
        className="w-full"
        disabled={busy || weekdays.length === 0 || (kind === OTHER && !name.trim())}
      >
        {t.garbage.add}
      </Button>
    </form>
  );
}

export default function AreaPage() {
  const { t, locale } = useLocale();
  const names = useWeekdayNames();
  const { profile } = useProfile();
  const { garbage, setGarbage, failed } = useGarbage();
  const { today } = useTokyoNow();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  /** Every change answers with the new list. */
  async function send(method: string, path: string, body?: object) {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/garbage${path}`, {
        method,
        headers: { "Content-Type": "application/json" },
        body: body && JSON.stringify(body),
      });
      if (!res.ok) {
        setError(res.status === 409 ? t.garbage.full : t.saveFailed);
        return false;
      }
      setGarbage(await res.json());
      return true;
    } catch {
      setError(t.saveFailed);
      return false;
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <Link href="/life" className="text-sm text-muted">
          ← {t.nav.life}
        </Link>
        <h1 className="mt-2 text-2xl font-bold">{t.modules.area}</h1>
      </div>

      <Card>
        <h2 className="mb-3 font-bold">{t.warnings.title}</h2>
        <WarningList />
      </Card>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">{t.garbage.title}</h2>
        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}
        {!garbage ? (
          <p className="text-sm text-muted">{failed ? t.loadFailed : t.loading}</p>
        ) : (
          <>
            {garbage.length === 0 ? (
              <p className="text-sm text-muted">{t.garbage.empty}</p>
            ) : (
              <Card>
                <NextGarbage garbage={garbage} today={today} />
              </Card>
            )}
            {profile?.city && (
              <a
                href={garbageSearchUrl(profile)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium underline"
              >
                {t.area.garbage}: {profile.city}
                <ExternalLink className="h-3.5 w-3.5" aria-hidden />
              </a>
            )}
            {garbage.length > 0 && (
              <Card>
                <h3 className="mb-1 font-bold">{t.garbage.list}</h3>
                <ul className="divide-y divide-border">
                  {garbage.map((g) => (
                    <li key={g.id} className="py-2">
                      <div className="flex items-center gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="break-words font-medium">{garbageLabel(g.kind, locale)}</p>
                          <p className="text-sm text-muted">
                            {WEEK.filter((d) => g.weekdays.includes(d)).map(names.long).join(", ")}
                            {" · "}
                            {g.weeks.length === 0
                              ? t.garbage.everyWeek
                              : g.weeks.map(t.garbage.week).join(", ")}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="shrink-0"
                          aria-label={t.me.remove(garbageLabel(g.kind, locale))}
                          disabled={busy}
                          onClick={() => send("DELETE", `/${g.id}`)}
                        >
                          <Trash2 className="h-4 w-4" aria-hidden />
                        </Button>
                      </div>
                      <label className="flex min-h-11 items-center gap-2 text-sm">
                        <input
                          type="checkbox"
                          className="h-5 w-5 accent-foreground"
                          checked={g.remind}
                          disabled={busy}
                          onChange={() => send("PATCH", `/${g.id}`, { remind: !g.remind })}
                        />
                        {t.garbage.remindShort}
                      </label>
                    </li>
                  ))}
                </ul>
              </Card>
            )}
            {garbage.some((g) => g.remind) && (
              <p className="text-sm text-muted">
                {t.transit.pushNote}{" "}
                <Link href="/settings/notifications" className="underline">
                  {t.transit.pushSettings}
                </Link>
              </p>
            )}
            <Card>
              <h3 className="mb-3 font-bold">{t.garbage.addTitle}</h3>
              <GarbageForm busy={busy} onSave={(g) => send("POST", "", g)} />
            </Card>
            <p className="text-xs text-muted">{t.garbage.note}</p>
          </>
        )}
      </section>
    </div>
  );
}
