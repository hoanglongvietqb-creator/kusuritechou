"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { MedCard, type Dose, type Medication } from "@/components/medications/MedCard";
import {
  MedicationForm,
  type MedicationInput,
} from "@/components/medications/MedicationForm";
import { Plus } from "lucide-react";
import Link from "next/link";
import { PushSetup } from "@/components/PushSetup";
import { closeDoseNotification } from "@/lib/push-client";
import { doseTag } from "@/lib/med-slots";
import { useTr } from "@/lib/i18n/use-tr";

const EARLY_CONFIRM_MS = 2 * 60 * 60 * 1000;

export default function MedicationsPage() {
  const { tr } = useTr();
  const [meds, setMeds] = useState<Medication[]>([]);
  const [loadError, setLoadError] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Medication | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/medications");
      if (!res.ok) throw new Error();
      setMeds(await res.json());
      setLoadError(false);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    // An installed PWA can stay open overnight; refresh when it comes back.
    const onVisible = () => {
      if (document.visibilityState === "visible") load();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [load]);

  async function checkIn(med: Medication, dose: Dose) {
    const early = new Date(dose.at).getTime() - Date.now() > EARLY_CONFIRM_MS;
    if (
      early &&
      !confirm(tr("{0}の予定までまだ時間があります。服用済みにしますか？", dose.time))
    ) {
      return;
    }

    const send = async (force: boolean) => {
      const res = await fetch(`/api/medications/${med.id}/log`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slotDate: dose.date,
          slotTime: dose.time,
          force,
        }),
      });
      return { ok: res.ok, data: await res.json() };
    };

    let result = await send(false);
    if (result.data.error === "duplicate") {
      if (!confirm(tr("{0}\nそれでも記録しますか？", tr(result.data.message)))) return;
      result = await send(true);
    }
    await load();
    if (!result.ok) {
      throw new Error(tr(result.data.message ?? result.data.error ?? "失敗しました"));
    }
    closeDoseNotification(doseTag(med.id, dose.date, dose.time)).catch(() => {});
  }

  async function skip(med: Medication, dose: Dose) {
    if (
      !confirm(
        tr("{0}の{1}を「飲まない」と記録しますか？\nこの回の通知は止まります。", dose.time, med.name)
      )
    ) {
      return;
    }
    await postDose(med, dose, "log", { status: "skipped" });
  }

  async function snooze(med: Medication, dose: Dose, minutes: number) {
    await postDose(med, dose, "snooze", { minutes });
  }

  async function postDose(
    med: Medication,
    dose: Dose,
    path: "log" | "snooze",
    extra: object
  ) {
    const res = await fetch(`/api/medications/${med.id}/${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slotDate: dose.date,
        slotTime: dose.time,
        ...extra,
      }),
    });
    const data = await res.json().catch(() => null);
    await load();
    if (!res.ok) {
      throw new Error(tr(data?.message ?? data?.error ?? "失敗しました"));
    }
    closeDoseNotification(doseTag(med.id, dose.date, dose.time)).catch(() => {});
  }

  async function saveStock(
    med: Medication,
    stock: number | null,
    unitsPerDose: number
  ) {
    const res = await fetch(`/api/medications/${med.id}/stock`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stock, unitsPerDose }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      throw new Error(tr(data?.error ?? "保存に失敗しました"));
    }
    await load();
  }

  async function undo(med: Medication, dose: Dose) {
    if (!confirm(tr("{0}の記録を取り消しますか？", dose.time))) return;
    const res = await fetch(
      `/api/medications/${med.id}/log?logId=${dose.logId}`,
      { method: "DELETE" }
    );
    if (!res.ok) throw new Error(tr("取り消しに失敗しました"));
    await load();
  }

  async function saveMed(body: MedicationInput) {
    const url = editing ? `/api/medications/${editing.id}` : "/api/medications";
    const method = editing ? "PUT" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      throw new Error(tr(data?.error ?? "保存に失敗しました"));
    }
    setShowForm(false);
    setEditing(null);
    load();
  }

  async function deleteMed(id: string) {
    if (!confirm(
        tr("削除すると、この薬の服用履歴も消えます。\n履歴を残すには、削除せずに「編集」で終了日を設定してください。\n削除しますか？")
      )) return;
    await fetch(`/api/medications/${id}`, { method: "DELETE" });
    load();
  }

  const ended = meds.filter((m) => m.ended);
  const renderMed = (med: Medication) => (
    <MedCard
      key={med.id}
      med={med}
      onCheckIn={checkIn}
      onSkip={skip}
      onSnooze={snooze}
      onStock={saveStock}
      onUndo={undo}
      onEdit={(m) => {
        setEditing(m);
        setShowForm(false);
        window.scrollTo({ top: 0 });
      }}
      onDelete={deleteMed}
    />
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-rose-med-dark">{tr("服薬管理")}</h1>
        <div className="flex items-center gap-2">
          <Link
            href="/medications/history"
            className="text-xs text-rose-med-dark underline"
          >
            {tr("履歴")}
          </Link>
          <Link
            href="/settings/notifications"
            className="text-xs text-rose-med-dark underline"
          >
            {tr("通知")}
          </Link>
          {!showForm && !editing && (
            <Button variant="rose" size="sm" onClick={() => setShowForm(true)}>
              <Plus className="h-4 w-4 mr-1" />
              {tr("追加")}
            </Button>
          )}
        </div>
      </div>

      {(showForm || editing) && (
        <MedicationForm
          key={editing?.id ?? "new"}
          initial={editing ?? undefined}
          onSubmit={saveMed}
          onCancel={() => {
            setShowForm(false);
            setEditing(null);
          }}
        />
      )}

      {meds.length > 0 && <PushSetup hideWhenOn />}

      {loadError && (
        <p role="alert" className="text-sm text-amber-700 bg-amber-50 p-3 rounded-lg">
          {tr("読み込めませんでした。通信状況を確認して、画面を開き直してください。")}
        </p>
      )}

      {loading ? (
        <p className="text-muted text-center">{tr("読み込み中...")}</p>
      ) : meds.length === 0 ? (
        !loadError && (
        <p className="text-muted text-center py-8">
          {tr("薬が登録されていません。追加ボタンから登録してください。")}
        </p>
        )
      ) : (
        <div className="space-y-4">
          {meds.filter((m) => !m.ended).map(renderMed)}
          {ended.length > 0 && (
            <details className="space-y-4">
              <summary className="cursor-pointer py-2 text-sm text-muted">
                {tr("服用が終わった薬（{0}）", ended.length)}
              </summary>
              {ended.map(renderMed)}
            </details>
          )}
        </div>
      )}
    </div>
  );
}
