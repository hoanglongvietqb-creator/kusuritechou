"use client";

import { Phone as PhoneIcon } from "lucide-react";
import { telHref } from "@/lib/emergency";
import type { Phone, Text } from "@/lib/guide/types";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export function PhoneCard({ phone }: { phone: Phone & { place?: Text } }) {
  const { locale } = useLocale();
  return (
    <a
      href={telHref(phone.number)}
      className="flex min-h-14 items-center gap-3 rounded-2xl border border-border bg-surface-elevated px-4 py-3"
    >
      <PhoneIcon className="h-5 w-5 shrink-0 text-water-dark" aria-hidden />
      <span className="min-w-0">
        <span className="block font-medium">{phone.name[locale]}</span>
        <span className="block text-lg font-bold">{phone.number}</span>
        <span className="block text-sm text-muted">{phone.hours[locale]}</span>
        {phone.place && (
          <span className="block text-sm text-muted">{phone.place[locale]}</span>
        )}
      </span>
    </a>
  );
}
