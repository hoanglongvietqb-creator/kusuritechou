"use client";

import { useCallback, useEffect, useState } from "react";
import type { Profile, ProfilePatch } from "@/lib/profile";

export async function patchProfile(
  patch: ProfilePatch & { onboarded?: true }
): Promise<Profile> {
  const res = await fetch("/api/profile", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(patch),
  });
  if (!res.ok) throw new Error(`profile ${res.status}`);
  return res.json();
}

export function useProfile() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/profile");
      if (!res.ok || res.redirected) throw new Error();
      setProfile(await res.json());
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { profile, setProfile, failed };
}
