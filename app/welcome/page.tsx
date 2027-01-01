"use client";

import { useState } from "react";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import { ProfileFields } from "@/components/profile/ProfileFields";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { profileFormValues, suggestModules, type ProfileDraft } from "@/lib/profile";
import { patchProfile, useProfile } from "@/lib/use-profile";

/** First visit: the assistant fills in the form, and the person checks it. */
export default function WelcomePage() {
  const { t, locale } = useLocale();
  const { profile, setProfile, failed } = useProfile();
  const [text, setText] = useState("");
  const [checking, setChecking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  if (!profile) {
    return (
      <p className="py-12 text-center text-muted">{failed ? t.loadFailed : t.loading}</p>
    );
  }

  async function readText() {
    setBusy(true);
    setNotice("");
    try {
      const res = await fetch("/api/profile/draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (!res.ok) {
        setNotice(res.status === 429 ? t.welcome.limited : t.welcome.failed);
      } else {
        const draft: ProfileDraft = await res.json();
        if (Object.keys(draft).length === 0) setNotice(t.welcome.nothing);
        setProfile((p) => p && { ...p, ...draft });
      }
    } catch {
      setNotice(t.welcome.failed);
    }
    setBusy(false);
    setChecking(true);
  }

  async function finish(skip: boolean) {
    setBusy(true);
    setError("");
    try {
      await patchProfile(
        skip
          ? { locale, onboarded: true }
          : {
              ...profileFormValues(profile!),
              locale,
              modules: suggestModules(profile!),
              onboarded: true,
            }
      );
      // A full load, so that the account is read again.
      window.location.replace("/");
    } catch {
      setError(t.saveFailed);
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <LanguageSwitch />
      {checking ? (
        <>
          <div>
            <h1 className="text-2xl font-bold">{t.welcome.check}</h1>
            <p className="mt-2 text-sm text-muted">{t.welcome.checkNote}</p>
          </div>
          {notice && (
            <p role="alert" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
              {notice}
            </p>
          )}
          <ProfileFields value={profile} onChange={setProfile} />
          <Button className="w-full" disabled={busy} onClick={() => finish(false)}>
            {t.welcome.finish}
          </Button>
        </>
      ) : (
        <>
          <div>
            <h1 className="text-2xl font-bold">{t.welcome.title}</h1>
            <label htmlFor="about" className="mt-2 block">
              {t.welcome.intro}
            </label>
          </div>
          <textarea
            id="about"
            rows={7}
            maxLength={1000}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t.welcome.placeholder}
            className="w-full rounded-xl border border-border bg-surface-elevated p-3 text-base placeholder:text-muted"
          />
          <p className="text-xs text-muted">{t.welcome.privacy}</p>
          <Button
            variant="violet"
            className="w-full"
            disabled={busy || !text.trim()}
            onClick={readText}
          >
            {busy ? t.welcome.filling : t.welcome.fill}
          </Button>
          <div className="grid grid-cols-2 gap-3">
            <Button variant="outline" disabled={busy} onClick={() => setChecking(true)}>
              {t.welcome.manual}
            </Button>
            <Button variant="ghost" disabled={busy} onClick={() => finish(true)}>
              {t.welcome.skip}
            </Button>
          </div>
        </>
      )}
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
