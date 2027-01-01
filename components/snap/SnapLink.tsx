"use client";

import Link from "next/link";
import { Camera } from "lucide-react";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export function SnapLink() {
  const { t } = useLocale();
  return (
    <Link
      href="/snap"
      className="flex items-center gap-4 rounded-2xl bg-water-dark p-4 text-white transition active:scale-[0.99]"
    >
      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white text-water-dark">
        <Camera className="h-7 w-7" aria-hidden />
      </span>
      <span className="min-w-0">
        <span className="block text-lg font-bold">{t.snap.title}</span>
        <span className="block text-sm">{t.snap.lead}</span>
      </span>
    </Link>
  );
}
