"use client";

import { useState } from "react";
import { BellRing, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { todayDateStringTokyo } from "@/lib/timezone";

export function ReminderForm({ title, date }: { title: string; date: string | null }) {
  const { t } = useLocale();
  const today = todayDateStringTokyo();
  const [what, setWhat] = useState(title.slice(0, 120));
  // A day that has passed cannot be reminded of; the printed date is shown above.
  const [when, setWhen] = useState(date && date >= today ? date : "");
  const [state, setState] = useState<"idle" | "busy" | "saved">("idle");
  const [error, setError] = useState("");

  if (state === "saved") {
    return (
      <p role="status" className="flex items-center gap-2 text-sm font-medium text-emerald-nut-dark">
        <Check className="h-4 w-4 shrink-0" aria-hidden />
        {t.reminders.saved}
      </p>
    );
  }
  return (
    <form
      className="space-y-3"
      onSubmit={async (e) => {
        e.preventDefault();
        setState("busy");
        setError("");
        try {
          const res = await fetch("/api/reminders", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title: what, dueOn: when }),
          });
          if (!res.ok) {
            setError(res.status === 409 ? t.reminders.full : t.saveFailed);
            setState("idle");
            return;
          }
          setState("saved");
        } catch {
          setError(t.saveFailed);
          setState("idle");
        }
      }}
    >
      <label className="block text-sm font-medium">
        {t.reminders.what}
        <Input
          className="mt-1"
          required
          maxLength={120}
          value={what}
          onChange={(e) => setWhat(e.target.value)}
        />
      </label>
      <label className="block text-sm font-medium">
        {t.reminders.when}
        <Input
          className="mt-1"
          type="date"
          required
          min={today}
          value={when}
          onChange={(e) => setWhen(e.target.value)}
        />
      </label>
      <Button
        type="submit"
        className="w-full gap-2"
        disabled={state === "busy" || !what.trim() || !when}
      >
        <BellRing className="h-4 w-4" aria-hidden />
        {t.reminders.save}
      </Button>
      <p className="text-xs text-muted">{t.reminders.times}</p>
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
    </form>
  );
}
