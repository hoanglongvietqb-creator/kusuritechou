"use client";

import { useEffect, useState } from "react";

export function useGuideChecks() {
  const [checks, setChecks] = useState<string[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetch("/api/guide")
      .then((r) => (r.ok && !r.redirected ? r.json() : Promise.reject(new Error(`${r.status}`))))
      .then(setChecks)
      .catch(() => setFailed(true));
  }, []);

  /** Throws when it could not be saved. */
  async function mark(todo: string, done: boolean) {
    const res = await fetch("/api/guide", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ todo, done }),
    });
    if (!res.ok || res.redirected) throw new Error(`guide ${res.status}`);
    setChecks(await res.json());
  }

  return { checks, failed, mark };
}
