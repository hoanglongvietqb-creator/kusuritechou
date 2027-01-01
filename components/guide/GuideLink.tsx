"use client";

import Link from "next/link";
import { ChevronRight, NotebookText } from "lucide-react";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export function GuideLink() {
  const { t } = useLocale();
  return (
    <Link
      href="/life/guide"
      className="flex items-center gap-4 rounded-2xl border border-border bg-surface-elevated p-4"
    >
      <NotebookText className="h-7 w-7 shrink-0 text-water-dark" aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="block text-lg font-bold">{t.guide.title}</span>
        <span className="block text-sm text-muted">{t.guide.lead}</span>
      </span>
      <ChevronRight className="h-4 w-4 shrink-0 text-muted" aria-hidden />
    </Link>
  );
}
