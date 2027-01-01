"use client";

import { useState } from "react";
import Link from "next/link";
import { ReminderForm } from "@/components/snap/ReminderForm";
import type { Situation } from "@/lib/guide/types";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { useGuideChecks } from "@/lib/use-guide-checks";
import { cn } from "@/lib/utils";

const action = "inline-flex min-h-11 items-center text-sm font-medium underline";

export function SituationView({ situation }: { situation: Situation }) {
  const { t, locale } = useLocale();
  const { checks, failed, mark } = useGuideChecks();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [reminding, setReminding] = useState<string | null>(null);

  async function toggle(todo: string, done: boolean) {
    setBusy(true);
    setError(false);
    try {
      await mark(todo, done);
    } catch {
      setError(true);
    }
    setBusy(false);
  }

  const done = situation.todos.filter((todo) => checks?.includes(todo.id)).length;
  return (
    <div className="space-y-5">
      <div>
        <Link href="/life/guide" className="text-sm text-muted">
          ← {t.guide.title}
        </Link>
        <h1 className="mt-2 text-2xl font-bold">{situation.title[locale]}</h1>
        <p className="mt-2">{situation.lead[locale]}</p>
        {checks && (
          <p role="status" className="mt-2 text-sm text-muted">
            {t.guide.progress(done, situation.todos.length)}
          </p>
        )}
      </div>
      {(failed || error) && (
        <p role="alert" className="text-sm text-red-700">
          {failed ? t.loadFailed : t.saveFailed}
        </p>
      )}

      <ul className="divide-y divide-border rounded-2xl border border-border bg-surface-elevated">
        {situation.todos.map((todo) => {
          const ticked = !!checks?.includes(todo.id);
          const title = todo.title[locale];
          const open = reminding === todo.id;
          return (
            <li key={todo.id} className="px-4 py-2">
              <label className="flex min-h-11 items-start gap-3 py-2">
                <input
                  type="checkbox"
                  className="mt-0.5 h-5 w-5 shrink-0 accent-foreground"
                  checked={ticked}
                  disabled={busy || !checks}
                  onChange={() => toggle(todo.id, !ticked)}
                />
                <span className="min-w-0">
                  <span className={cn("block font-medium", ticked && "text-muted line-through")}>
                    {title}
                  </span>
                  {todo.due && !ticked && (
                    <span className="block text-sm text-rose-med-dark">{todo.due[locale]}</span>
                  )}
                </span>
              </label>
              <div className="flex flex-wrap gap-x-5 pl-8">
                {todo.article && (
                  <Link
                    href={`/life/guide/${todo.article}`}
                    aria-label={`${t.guide.read}: ${title}`}
                    className={action}
                  >
                    {t.guide.read}
                  </Link>
                )}
                {todo.due && !ticked && (
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-label={`${open ? t.guide.close : t.guide.remind}: ${title}`}
                    className={action}
                    onClick={() => setReminding(open ? null : todo.id)}
                  >
                    {open ? t.guide.close : t.guide.remind}
                  </button>
                )}
              </div>
              {open && !ticked && (
                <div className="py-3 pl-8">
                  <ReminderForm title={title} date={null} />
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
