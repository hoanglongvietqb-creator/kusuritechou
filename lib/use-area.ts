"use client";

import { useEffect, useState } from "react";
import type { Garbage } from "@/lib/garbage";
import type { Prefecture } from "@/lib/profile";
import type { Warnings } from "@/lib/warning-labels";

export function useGarbage() {
  const [garbage, setGarbage] = useState<Garbage[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    fetch("/api/garbage")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`${r.status}`))))
      .then(setGarbage)
      .catch(() => setFailed(true));
  }, []);
  return { garbage, setGarbage, failed };
}

/** Undefined while loading; `warnings` is null when they are not known. */
export function useWarnings() {
  const [state, setState] = useState<{ prefecture: Prefecture | null; warnings: Warnings | null }>();
  useEffect(() => {
    let last = 0;
    const load = () => {
      if (document.visibilityState === "hidden" || Date.now() - last < 5 * 60_000) return;
      last = Date.now();
      fetch("/api/warnings")
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`${r.status}`))))
        .then(setState)
        // Never leave an old "all clear" on the screen.
        .catch(() => setState((s) => ({ prefecture: s?.prefecture ?? null, warnings: null })));
    };
    load();
    const timer = setInterval(load, 60_000);
    document.addEventListener("visibilitychange", load);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", load);
    };
  }, []);
  return state;
}
