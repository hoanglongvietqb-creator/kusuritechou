"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { daysLeft, type Reminder } from "@/lib/reminders";
import { todayDateStringTokyo } from "@/lib/timezone";
import { cn } from "@/lib/utils";

/** Shows nothing while there is nothing to do. */
export function Deadlines() {
  const { t, locale } = useLocale();
  const [list, setList] = useState<Reminder[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/reminders")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`${r.status}`))))
      .then(setList)
      // A bill must not seem to be gone only because the list did not load.
      .catch(() => setError(t.loadFailed));
    // Changing the language must not load again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function done(id: string) {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/reminders/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(`${res.status}`);
      setList(await res.json());
    } catch {
      setError(t.saveFailed);
    } finally {
      setBusy(false);
    }
  }

  if (list.length === 0 && !error) return null;
  const today = todayDateStringTokyo();
  const date = new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "ja-JP", {
    weekday: "short",
    month: "numeric",
    day: "numeric",
    timeZone: "UTC",
  });
  return (
    <Card>
      <h2 className="font-bold">{t.reminders.title}</h2>
      {error && (
        <p role="alert" className="mt-1 text-sm text-red-700">
          {error}
        </p>
      )}
      <ul className="divide-y divide-border">
        {list.map((r) => {
          const left = daysLeft(r.dueOn, today);
          return (
            <li key={r.id} className="flex items-center gap-3 py-2">
              <div className="min-w-0 flex-1">
                <p className="break-words font-medium">{r.title}</p>
                <p className={cn("text-sm", left <= 1 ? "font-bold text-red-700" : "text-muted")}>
                  {date.format(new Date(`${r.dueOn}T00:00:00Z`))} ・ {t.reminders.left(left)}
                </p>
              </div>
              <Button
                variant="outline"
                className="shrink-0"
                aria-label={t.reminders.doneLabel(r.title)}
                disabled={busy}
                onClick={() => done(r.id)}
              >
                {t.reminders.done}
              </Button>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
