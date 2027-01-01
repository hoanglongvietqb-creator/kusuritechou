"use client";

import { useEffect, useState } from "react";
import type { SkillProgress } from "@/lib/skills";

export function useSkillProgress() {
  const [progress, setProgress] = useState<SkillProgress | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetch("/api/skills")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`${r.status}`))))
      .then(setProgress)
      .catch(() => setFailed(true));
  }, []);

  /** Throws when it could not be saved. */
  async function mark(skill: string, done: boolean) {
    const res = await fetch("/api/skills", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ skill, done }),
    });
    if (!res.ok) throw new Error(`skills ${res.status}`);
    setProgress(await res.json());
  }

  return { progress, failed, mark };
}
