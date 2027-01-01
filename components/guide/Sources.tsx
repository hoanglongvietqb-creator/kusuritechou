"use client";

import { ExternalLink } from "lucide-react";
import type { Source } from "@/lib/guide/types";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export function Sources({ list }: { list: Source[] }) {
  const { locale } = useLocale();
  return (
    <ul className="mt-1">
      {list.map((source) => (
        <li key={source.url}>
          <a
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-1.5 text-sm underline"
          >
            {source.name[locale]}
            <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden />
          </a>
        </li>
      ))}
    </ul>
  );
}
