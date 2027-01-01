"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink, Star, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import type { Place } from "@/lib/places";
import { mapsSearchUrl } from "@/lib/profile";
import { cn } from "@/lib/utils";

const EMPTY = { name: "", area: "", note: "" };

export default function DiningPage() {
  const { t } = useLocale();
  const [places, setPlaces] = useState<Place[] | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/places")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`${r.status}`))))
      .then(setPlaces)
      .catch(() => setError(t.loadFailed));
    // Changing the language must not load again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Every change answers with the new list. */
  async function send(method: string, path: string, body?: object) {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/places${path}`, {
        method,
        headers: { "Content-Type": "application/json" },
        body: body && JSON.stringify(body),
      });
      if (!res.ok) {
        setError(res.status === 409 ? t.dining.full : t.saveFailed);
        return false;
      }
      setPlaces(await res.json());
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
        <h1 className="mt-2 text-2xl font-bold">
          {places?.length ? t.dining.savedCount(places.length) : t.dining.saved}
        </h1>
      </div>

      <Card>
        <form
          className="space-y-3"
          onSubmit={async (e) => {
            e.preventDefault();
            if (await send("POST", "", { ...form, rating: null })) setForm(EMPTY);
          }}
        >
          {(
            [
              ["name", t.dining.name, 80],
              ["area", t.dining.place, 40],
              ["note", t.dining.note, 300],
            ] as const
          ).map(([key, label, max]) => (
            <label key={key} className="block text-sm font-medium">
              {label}
              <Input
                className="mt-1"
                required={key === "name"}
                maxLength={max}
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              />
            </label>
          ))}
          <Button
            type="submit"
            variant="emerald"
            className="w-full"
            disabled={busy || !form.name.trim()}
          >
            {t.dining.addPlace}
          </Button>
        </form>
      </Card>

      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
      {!places && !error && <p className="text-center text-muted">{t.loading}</p>}
      {places?.length === 0 && (
        <p className="text-sm text-muted">{t.dining.savedEmpty}</p>
      )}

      <ul className="space-y-3">
        {places?.map((place) => (
          <li key={place.id}>
            <Card>
              <div className="flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <h2 className="break-words font-bold">{place.name}</h2>
                  <p className="text-sm text-muted">
                    {[place.rating ? t.dining.been : t.dining.wish, place.area]
                      .filter(Boolean)
                      .join(" ・ ")}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="shrink-0"
                  aria-label={t.me.remove(place.name)}
                  disabled={busy}
                  onClick={() => send("DELETE", `/${place.id}`)}
                >
                  <Trash2 className="h-4 w-4" aria-hidden />
                </Button>
              </div>
              {place.note && <p className="mt-1 break-words text-sm">{place.note}</p>}
              <div className="mt-2 flex items-center justify-between">
                <div role="group" aria-label={place.name} className="-ml-2 flex">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      aria-label={t.dining.stars(n)}
                      aria-pressed={place.rating === n}
                      disabled={busy}
                      onClick={() =>
                        // The same star again turns it back into a wish.
                        send("PATCH", `/${place.id}`, {
                          rating: place.rating === n ? null : n,
                        })
                      }
                      className="flex h-11 w-10 items-center justify-center"
                    >
                      <Star
                        className={cn(
                          "h-5 w-5",
                          n <= (place.rating ?? 0)
                            ? "fill-amber-500 text-amber-700"
                            : "text-muted"
                        )}
                        aria-hidden
                      />
                    </button>
                  ))}
                </div>
                <a
                  href={mapsSearchUrl([place.name, place.area].filter(Boolean).join(" "))}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium underline"
                >
                  {t.dining.map}
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                </a>
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}
