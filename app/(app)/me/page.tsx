"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, ChevronRight, Settings, X } from "lucide-react";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import { ProfileFields } from "@/components/profile/ProfileFields";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import {
  MODULES,
  profileFormValues,
  suggestModules,
  type ModuleId,
  type ProfilePatch,
} from "@/lib/profile";
import { patchProfile, useProfile } from "@/lib/use-profile";

export default function MePage() {
  const { t } = useLocale();
  const { profile, setProfile, failed } = useProfile();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<"saved" | "failed" | null>(null);

  if (!profile) {
    return (
      <p className="py-12 text-center text-muted">{failed ? t.loadFailed : t.loading}</p>
    );
  }

  /** Only what changed is sent, and unsaved typing in the form is kept. */
  async function save(patch: ProfilePatch) {
    setBusy(true);
    setMessage(null);
    try {
      const saved = await patchProfile(patch);
      const changed = Object.fromEntries(
        Object.keys(patch).map((k) => [k, saved[k as keyof ProfilePatch]])
      );
      setProfile((p) => p && { ...p, ...changed });
      setMessage("saved");
    } catch {
      setMessage("failed");
    } finally {
      setBusy(false);
    }
  }

  const shown = profile.modules.length > 0 ? profile.modules : suggestModules(profile);
  const hidden = MODULES.filter((m) => !shown.includes(m));

  function move(id: ModuleId, by: number) {
    const next = shown.filter((m) => m !== id);
    next.splice(shown.indexOf(id) + by, 0, id);
    save({ modules: next });
  }

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">{t.me.title}</h1>

      <LanguageSwitch onChange={(locale) => save({ locale })} />

      <p
        role="status"
        className={
          message === null
            ? "sr-only"
            : message === "saved"
              ? "text-sm text-emerald-nut-dark"
              : "text-sm text-red-700"
        }
      >
        {message === "saved" ? t.me.saved : message === "failed" ? t.saveFailed : ""}
      </p>

      <Card>
        <h2 className="font-bold">{t.me.cards}</h2>
        <p className="mt-1 text-xs text-muted">{t.me.cardsNote}</p>
        <ul className="mt-2 divide-y divide-border">
          {[...shown, ...hidden].map((id) => {
            const on = shown.includes(id);
            const name = t.modules[id];
            return (
              <li key={id} className="flex min-h-12 items-center">
                <label className="flex min-h-11 flex-1 items-center gap-3 text-sm">
                  <input
                    type="checkbox"
                    className="h-5 w-5 accent-foreground"
                    checked={on}
                    // An empty choice would mean "not chosen yet".
                    disabled={busy || (on && shown.length === 1)}
                    onChange={() =>
                      save({
                        modules: on ? shown.filter((m) => m !== id) : [...shown, id],
                      })
                    }
                  />
                  {name}
                </label>
                {on && (
                  <>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={t.me.up(name)}
                      disabled={busy || id === shown[0]}
                      onClick={() => move(id, -1)}
                    >
                      <ArrowUp className="h-4 w-4" aria-hidden />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={t.me.down(name)}
                      disabled={busy || id === shown.at(-1)}
                      onClick={() => move(id, 1)}
                    >
                      <ArrowDown className="h-4 w-4" aria-hidden />
                    </Button>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      </Card>

      <Card>
        <h2 className="font-bold">{t.me.notes}</h2>
        {profile.notes.length === 0 ? (
          <p className="mt-2 text-sm text-muted">{t.me.notesEmpty}</p>
        ) : (
          <ul className="mt-1 divide-y divide-border">
            {profile.notes.map((note) => (
              <li key={note} className="flex items-center gap-2">
                <span className="min-w-0 flex-1 break-words py-2 text-sm">{note}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={t.me.remove(note)}
                  disabled={busy}
                  onClick={() => save({ notes: profile.notes.filter((n) => n !== note) })}
                >
                  <X className="h-4 w-4" aria-hidden />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card>
        <h2 className="mb-3 font-bold">{t.me.profile}</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            save(profileFormValues(profile));
          }}
        >
          <ProfileFields value={profile} onChange={setProfile} />
          <Button type="submit" className="mt-5 w-full" disabled={busy}>
            {t.me.save}
          </Button>
          {message && (
            <p aria-hidden className="mt-2 text-center text-sm">
              {message === "saved" ? t.me.saved : t.saveFailed}
            </p>
          )}
        </form>
      </Card>

      <Link
        href="/settings"
        className="flex min-h-14 items-center gap-3 rounded-2xl border border-border bg-surface-elevated px-4"
      >
        <Settings className="h-5 w-5" aria-hidden />
        <span className="flex-1 text-sm font-medium">{t.me.settings}</span>
        <ChevronRight className="h-4 w-4 text-muted" aria-hidden />
      </Link>
    </div>
  );
}
