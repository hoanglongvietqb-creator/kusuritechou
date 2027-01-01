"use client";

import { TagPicker } from "@/components/profile/TagPicker";
import { Input } from "@/components/ui/input";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import {
  PREFECTURE_LABEL,
  PREFECTURES,
  type Prefecture,
  type Profile,
} from "@/lib/profile";

export function ProfileFields({
  value,
  onChange,
}: {
  value: Profile;
  onChange: (value: Profile) => void;
}) {
  const { t, locale } = useLocale();
  const set = (patch: Partial<Profile>) => onChange({ ...value, ...patch });

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3">
        <label className="block text-sm font-medium">
          {t.form.prefecture}
          <select
            value={value.prefecture ?? ""}
            onChange={(e) => set({ prefecture: (e.target.value || null) as Prefecture | null })}
            className="mt-1 h-11 w-full rounded-xl border border-border bg-surface-elevated px-3 text-base"
          >
            <option value="">{t.form.unset}</option>
            {PREFECTURES.map((p) => (
              <option key={p} value={p}>
                {PREFECTURE_LABEL[p][locale]}
              </option>
            ))}
          </select>
        </label>
        {(["city", "homeStation", "workStation"] as const).map((key) => (
          <label key={key} className="block text-sm font-medium">
            {t.form[key]}
            <Input
              className="mt-1"
              maxLength={40}
              value={value[key] ?? ""}
              onChange={(e) => set({ [key]: e.target.value || null })}
            />
          </label>
        ))}
        <label className="block text-sm font-medium">
          {t.form.leaveHomeAt}
          <Input
            className="mt-1"
            type="time"
            value={value.leaveHomeAt ?? ""}
            onChange={(e) => set({ leaveHomeAt: e.target.value || null })}
          />
        </label>
      </div>
      {(["likes", "avoids", "skills"] as const).map((kind) => (
        <TagPicker
          key={kind}
          kind={kind}
          value={value[kind]}
          onChange={(tags) => set({ [kind]: tags })}
        />
      ))}
    </div>
  );
}
