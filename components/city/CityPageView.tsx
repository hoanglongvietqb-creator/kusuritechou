"use client";

import Link from "next/link";
import { CityView } from "@/components/city/CityView";
import type { CityGuide } from "@/lib/city/types";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export function CityPageView({ city }: { city: CityGuide }) {
  const { t } = useLocale();
  return (
    <div className="space-y-4">
      <Link href="/life/city" className="text-sm text-muted">
        ← {t.city.title}
      </Link>
      <CityView city={city} />
    </div>
  );
}
