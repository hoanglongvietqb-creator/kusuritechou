"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { PushSetup } from "@/components/PushSetup";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useTr } from "@/lib/i18n/use-tr";

type Prefs = {
  emailReminders: boolean;
  pushReminders: boolean;
  preDoseEnabled: boolean;
  overdueEnabled: boolean;
  quietHoursStart: string | null;
  quietHoursEnd: string | null;
};

export default function NotificationsSettingsPage() {
  const { tr } = useTr();
  const [prefs, setPrefs] = useState<Prefs | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/notifications/preferences");
    setPrefs(await res.json());
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function save(updates: Partial<Prefs>) {
    setLoading(true);
    const res = await fetch("/api/notifications/preferences", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });
    setPrefs(await res.json());
    setLoading(false);
  }

  if (!prefs) {
    return <p className="text-muted text-center py-12">{tr("読み込み中...")}</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <Link href="/medications" className="text-sm text-rose-med-dark">
          {tr("← 服薬")}
        </Link>
        <h1 className="text-2xl font-bold text-rose-med-dark mt-2">{tr("通知設定")}</h1>
        <p className="text-sm text-muted mt-1">
          {tr("服薬5分前と未記録時にお知らせします。画面の通知は最初の1時間は15分ごと、その後は1時間ごと。メールは1時間ごとです。")}
        </p>
      </div>

      <PushSetup />

      <Card className="p-4 space-y-4">
        <label className="flex items-center justify-between text-sm">
          <span>{tr("メール通知")}</span>
          <input
            type="checkbox"
            checked={prefs.emailReminders}
            onChange={(e) => save({ emailReminders: e.target.checked })}
            disabled={loading}
          />
        </label>
        <label className="flex items-center justify-between text-sm">
          <span>{tr("プッシュ通知")}</span>
          <input
            type="checkbox"
            checked={prefs.pushReminders}
            onChange={(e) => save({ pushReminders: e.target.checked })}
            disabled={loading}
          />
        </label>
        <label className="flex items-center justify-between text-sm">
          <span>{tr("服用5分前のリマインド")}</span>
          <input
            type="checkbox"
            checked={prefs.preDoseEnabled}
            onChange={(e) => save({ preDoseEnabled: e.target.checked })}
            disabled={loading}
          />
        </label>
        <label className="flex items-center justify-between text-sm">
          <span>{tr("未記録時のくり返し")}</span>
          <input
            type="checkbox"
            checked={prefs.overdueEnabled}
            onChange={(e) => save({ overdueEnabled: e.target.checked })}
            disabled={loading}
          />
        </label>
      </Card>

      <Card className="p-4 space-y-3">
        <p className="text-sm font-medium">{tr("おやすみ時間（任意）")}</p>
        <div className="flex gap-2 items-center">
          <Input
            type="time"
            value={prefs.quietHoursStart ?? ""}
            onChange={(e) => save({ quietHoursStart: e.target.value || null })}
          />
          <span className="text-muted">〜</span>
          <Input
            type="time"
            value={prefs.quietHoursEnd ?? ""}
            onChange={(e) => save({ quietHoursEnd: e.target.value || null })}
          />
        </div>
      </Card>

    </div>
  );
}
