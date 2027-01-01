"use client";

import Link from "next/link";
import { Hospital, Phone } from "lucide-react";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export function HelpLinks() {
  const { t } = useLocale();
  return (
    <nav aria-label={t.home.help} className="grid grid-cols-2 gap-3">
      <Link
        href="/hospitals"
        className="flex min-h-14 items-center gap-2 rounded-2xl bg-foreground px-4 text-sm font-medium text-white"
      >
        <Hospital className="h-5 w-5 shrink-0" aria-hidden />
        {t.home.hospitals}
      </Link>
      <Link
        href="/emergency"
        className="flex min-h-14 items-center gap-2 rounded-2xl bg-alarm px-4 text-sm font-medium text-white"
      >
        <Phone className="h-5 w-5 shrink-0" aria-hidden />
        {t.home.emergency}
      </Link>
    </nav>
  );
}
