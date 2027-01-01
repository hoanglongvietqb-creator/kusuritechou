"use client";

import { GuideLink } from "@/components/guide/GuideLink";
import { ModuleCard } from "@/components/life/ModuleCards";
import { SnapLink } from "@/components/snap/SnapLink";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { useProfile } from "@/lib/use-profile";

export default function LifePage() {
  const { t } = useLocale();
  const { profile, failed } = useProfile();
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t.nav.life}</h1>
      <SnapLink />
      <GuideLink />
      {profile ? (
        (["transit", "dining", "skills", "area"] as const).map((id) => (
          <ModuleCard key={id} id={id} profile={profile} />
        ))
      ) : (
        <p className="py-12 text-center text-muted">{failed ? t.loadFailed : t.loading}</p>
      )}
    </div>
  );
}
