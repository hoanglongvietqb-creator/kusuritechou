"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, Images, Trash2 } from "lucide-react";
import { SnapResult } from "@/components/snap/SnapResult";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { Messages } from "@/lib/i18n/messages";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { shrinkPhoto } from "@/lib/shrink-photo";
import { MAX_QUESTION, MAX_THREAD, type Snap, type Thread } from "@/lib/snap";
import { useProfile } from "@/lib/use-profile";

const problem = (t: Messages, status: number) =>
  status === 429
    ? t.snap.limited
    : status === 503
      ? t.chat.unavailable
      : status === 502
        ? t.chat.busy
        : status === 422
          ? t.snap.unreadable
          : t.snap.failed;

export default function SnapPage() {
  const { t } = useLocale();
  const { profile, failed } = useProfile();
  const camera = useRef<HTMLInputElement>(null);
  const album = useRef<HTMLInputElement>(null);
  // Only the latest photo may fill the screen.
  const run = useRef(0);
  const [photo, setPhoto] = useState<{ blob: Blob; url: string } | null>(null);
  const [snap, setSnap] = useState<Snap | null>(null);
  const [reading, setReading] = useState(false);
  const [error, setError] = useState("");
  const [thread, setThread] = useState<Thread>([]);
  const [question, setQuestion] = useState("");
  const [asking, setAsking] = useState(false);
  const [askError, setAskError] = useState("");

  const url = photo?.url;
  useEffect(() => () => void (url && URL.revokeObjectURL(url)), [url]);

  async function read(blob: Blob, id: number, toThrowAway = false) {
    setReading(true);
    setError("");
    try {
      const form = new FormData();
      form.append("image", blob, "photo.jpg");
      if (toThrowAway) form.append("as", "garbage");
      const res = await fetch("/api/ai/snap", { method: "POST", body: form });
      const data = res.ok ? await res.json() : null;
      if (id !== run.current) return;
      if (data) setSnap(data);
      else setError(problem(t, res.status));
    } catch {
      if (id === run.current) setError(t.snap.failed);
    } finally {
      if (id === run.current) setReading(false);
    }
  }

  async function choose(file: File) {
    const id = ++run.current;
    setSnap(null);
    setThread([]);
    setQuestion("");
    setAsking(false);
    setAskError("");
    setError("");
    setPhoto(null);
    setReading(true);
    let blob: Blob;
    try {
      blob = await shrinkPhoto(file);
    } catch {
      if (id !== run.current) return;
      setReading(false);
      setError(t.snap.badImage);
      return;
    }
    if (id !== run.current) return;
    setPhoto({ blob, url: URL.createObjectURL(blob) });
    await read(blob, id);
  }

  async function ask() {
    if (!photo || !snap || !question.trim() || asking) return;
    const id = run.current;
    const asked = question.trim();
    setAsking(true);
    setAskError("");
    try {
      const form = new FormData();
      form.append("image", photo.blob, "photo.jpg");
      form.append("question", asked);
      form.append("summary", `${snap.title}\n${snap.summary}`);
      form.append("thread", JSON.stringify(thread.slice(-MAX_THREAD)));
      const res = await fetch("/api/ai/snap", { method: "POST", body: form });
      const data = res.ok ? await res.json() : null;
      if (id !== run.current) return;
      if (data) {
        setThread((all) => [
          ...all,
          { question: asked, answer: String(data.answer).slice(0, 3000) },
        ]);
        setQuestion("");
      } else {
        setAskError(problem(t, res.status));
      }
    } catch {
      if (id === run.current) setAskError(t.snap.failed);
    } finally {
      if (id === run.current) setAsking(false);
    }
  }

  const started = photo !== null || reading;
  const picker = (ref: typeof camera, fromCamera: boolean) => (
    <input
      ref={ref}
      type="file"
      accept="image/*"
      capture={fromCamera ? "environment" : undefined}
      className="hidden"
      onChange={(e) => {
        const file = e.target.files?.[0];
        if (file) choose(file);
        e.target.value = "";
      }}
    />
  );

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold">{t.snap.title}</h1>
        {!started && <p className="mt-1 text-muted">{t.snap.lead}</p>}
      </header>
      {picker(camera, true)}
      {picker(album, false)}

      {photo && (
        <div className="relative overflow-hidden rounded-2xl bg-foreground">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photo.url}
            alt=""
            className={`mx-auto object-contain ${snap ? "max-h-40" : "max-h-[50dvh]"}`}
          />
          {reading && <div aria-hidden className="snap-scan" />}
        </div>
      )}
      <p role="status" className="text-center font-medium empty:hidden">
        {reading && t.snap.reading}
      </p>
      {error && (
        <div role="alert" className="space-y-3 rounded-2xl bg-amber-50 p-4 text-amber-900">
          <p className="text-sm">{error}</p>
          {photo && (
            <Button variant="outline" onClick={() => read(photo.blob, run.current)}>
              {t.snap.retry}
            </Button>
          )}
        </div>
      )}

      {snap &&
        (profile ? (
          // A new photo starts with fresh reminder forms.
          <SnapResult key={url} snap={snap} profile={profile} />
        ) : (
          <p className="text-center text-muted">{failed ? t.loadFailed : t.loading}</p>
        ))}

      {photo && (snap?.kind === "product" || snap?.kind === "other") && (
        <Button
          variant="outline"
          className="w-full gap-2"
          disabled={reading}
          onClick={() => read(photo.blob, run.current, true)}
        >
          <Trash2 className="h-4 w-4" aria-hidden />
          {t.snap.throwAway}
        </Button>
      )}

      {snap && (
        <Card className="space-y-3">
          <h2 className="font-bold">{t.snap.ask}</h2>
          {thread.map((m, i) => (
            <div key={i} className="space-y-1">
              <p className="break-words text-sm text-muted">{m.question}</p>
              <p className="whitespace-pre-line break-words">{m.answer}</p>
            </div>
          ))}
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              ask();
            }}
          >
            <Input
              aria-label={t.snap.ask}
              placeholder={t.snap.askPlaceholder}
              maxLength={MAX_QUESTION}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
            />
            <Button
              type="submit"
              variant="violet"
              className="shrink-0"
              disabled={asking || !question.trim()}
            >
              {asking ? "..." : t.snap.send}
            </Button>
          </form>
          {askError && (
            <p role="alert" className="text-sm text-red-700">
              {askError}
            </p>
          )}
        </Card>
      )}
      {snap && <p className="text-xs text-muted">{t.snap.disclaimer}</p>}

      <div className="space-y-3">
        <Button
          variant="water"
          className={`w-full gap-2 ${started ? "" : "h-20 text-lg"}`}
          disabled={reading}
          onClick={() => camera.current?.click()}
        >
          <Camera className={started ? "h-5 w-5" : "h-7 w-7"} aria-hidden />
          {started ? t.snap.again : t.snap.take}
        </Button>
        <Button
          variant="outline"
          className="w-full gap-2"
          disabled={reading}
          onClick={() => album.current?.click()}
        >
          <Images className="h-5 w-5" aria-hidden />
          {t.snap.choose}
        </Button>
        <p className="text-xs text-muted">{t.snap.privacy}</p>
      </div>
    </div>
  );
}
