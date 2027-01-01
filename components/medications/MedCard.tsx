"use client";

import { useState } from "react";
import { Card, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FOOD_TIMING_LABEL } from "@/lib/constants";
import {
  describeSchedule,
  formatDateJa,
  type DaySchedule,
} from "@/lib/med-schedule";
import { formatTokyo } from "@/lib/timezone";
import type { DoseLogStatus, FoodTiming } from "@/lib/db/schema";
import { StockEditor } from "@/components/medications/StockEditor";
import { AlertTriangle, Check } from "lucide-react";

export type Dose = {
  date: string;
  time: string;
  at: string;
  status: "open" | DoseLogStatus;
  takenAt: string | null;
  logId: string | null;
  snoozedUntil: string | null;
};

export type Medication = DaySchedule & {
  id: string;
  name: string;
  dosage: string;
  scheduleTimes: string[];
  hasInvalidTimes: boolean;
  doses: Dose[];
  /** Next day after today it is taken; null when there is none. */
  nextDate: string | null;
  ended: boolean;
  unitsPerDose: number;
  /** null when stock is not being counted */
  stock: { remaining: number; low: boolean; message: string | null } | null;
  foodTiming: FoodTiming;
  contraindications: string | null;
};

type MedCardProps = {
  med: Medication;
  onCheckIn: (med: Medication, dose: Dose) => Promise<void>;
  onSkip: (med: Medication, dose: Dose) => Promise<void>;
  onSnooze: (med: Medication, dose: Dose, minutes: number) => Promise<void>;
  onStock: (
    med: Medication,
    stock: number | null,
    unitsPerDose: number
  ) => Promise<void>;
  onUndo: (med: Medication, dose: Dose) => Promise<void>;
  onEdit?: (med: Medication) => void;
  onDelete?: (id: string) => void;
};

const SNOOZE_MINUTES = [10, 30, 60];

/** From 10 minutes before the dose, when reminders are about to start. */
function canSnooze(dose: Dose) {
  return new Date(dose.at).getTime() - Date.now() <= 10 * 60 * 1000;
}

function doseLabel(dose: Dose) {
  const today = formatTokyo(new Date(), "yyyy-MM-dd");
  if (dose.date < today) return `昨日 ${dose.time}`;
  if (dose.date > today) return `明日 ${dose.time}`;
  return dose.time;
}

export function MedCard({
  med,
  onCheckIn,
  onSkip,
  onSnooze,
  onStock,
  onUndo,
  onEdit,
  onDelete,
}: MedCardProps) {
  const [loading, setLoading] = useState(false);
  const [snoozing, setSnoozing] = useState<string | null>(null);
  const [editingStock, setEditingStock] = useState(false);
  const [warning, setWarning] = useState<string | null>(null);

  async function run(action: () => Promise<void>) {
    setLoading(true);
    setWarning(null);
    try {
      await action();
    } catch (e) {
      setWarning(e instanceof Error ? e.message : "記録に失敗しました");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="border-rose-med/30">
      <CardTitle className="text-rose-med-dark">{med.name}</CardTitle>
      <p className="text-sm text-muted mt-1">
        {med.dosage} · {FOOD_TIMING_LABEL[med.foodTiming]}
      </p>
      <p className="text-sm text-muted">{describeSchedule(med)}</p>
      {med.contraindications && (
        <p className="text-xs text-amber-700 mt-2 flex gap-1">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
          {med.contraindications}
        </p>
      )}
      {med.hasInvalidTimes && (
        <p className="text-xs text-amber-700 mt-2 bg-amber-50 p-2 rounded-lg">
          読み取れない服用時間があり、通知されません。「編集」から時間を設定し直してください。
        </p>
      )}
      {med.doses.length === 0 && !med.hasInvalidTimes && (
        <p className="text-sm mt-3">
          {med.ended
            ? "服用期間が終わりました"
            : `今日は飲む日ではありません${
                med.nextDate ? `（次回 ${formatDateJa(med.nextDate)}）` : ""
              }`}
        </p>
      )}
      <ul className="mt-3 divide-y divide-border">
        {med.doses.map((dose) => {
          const label = doseLabel(dose);
          const key = `${dose.date}-${dose.time}`;
          const snoozedUntil =
            dose.snoozedUntil && new Date(dose.snoozedUntil) > new Date()
              ? formatTokyo(new Date(dose.snoozedUntil), "HH:mm")
              : null;
          return (
            <li key={key} className="py-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium">{label}</span>
                {dose.status === "open" ? (
                  <Button
                    variant="rose"
                    disabled={loading}
                    aria-label={`${med.name} ${label}を服用済みにする`}
                    onClick={() => run(() => onCheckIn(med, dose))}
                  >
                    服用済みにする
                  </Button>
                ) : (
                  <span className="flex items-center gap-1 text-sm">
                    {dose.status === "taken" && dose.takenAt ? (
                      <span className="flex items-center gap-1 text-emerald-nut-dark">
                        <Check className="h-4 w-4" aria-hidden />
                        {formatTokyo(new Date(dose.takenAt), "HH:mm")} 服用
                      </span>
                    ) : (
                      <span className="text-muted">飲まない</span>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-muted"
                      disabled={loading}
                      aria-label={`${med.name} ${label}の記録を取り消す`}
                      onClick={() => run(() => onUndo(med, dose))}
                    >
                      取消
                    </Button>
                  </span>
                )}
              </div>
              {dose.status === "open" && (
                <div className="mt-1 flex flex-wrap items-center justify-end gap-1">
                  {snoozedUntil && (
                    <span className="mr-auto text-xs text-muted">
                      {snoozedUntil}に再通知
                    </span>
                  )}
                  {canSnooze(dose) && (
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={loading}
                      aria-expanded={snoozing === key}
                      aria-label={`${med.name} ${label}をあとで通知`}
                      onClick={() => setSnoozing(snoozing === key ? null : key)}
                    >
                      あとで通知
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={loading}
                    aria-label={`${med.name} ${label}を飲まない`}
                    onClick={() => run(() => onSkip(med, dose))}
                  >
                    今回は飲まない
                  </Button>
                </div>
              )}
              {dose.status === "open" && snoozing === key && (
                <div className="mt-1 grid grid-cols-3 gap-2">
                  {SNOOZE_MINUTES.map((minutes) => (
                    <Button
                      key={minutes}
                      variant="outline"
                      size="sm"
                      disabled={loading}
                      onClick={() =>
                        run(async () => {
                          await onSnooze(med, dose, minutes);
                          setSnoozing(null);
                        })
                      }
                    >
                      {minutes}分後
                    </Button>
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {warning && (
        <p
          role="alert"
          className="text-xs text-amber-700 mt-2 bg-amber-50 p-2 rounded-lg"
        >
          {warning}
        </p>
      )}
      {med.stock && (
        <p
          className={
            med.stock.low
              ? "mt-2 rounded-lg bg-amber-50 p-2 text-sm text-amber-800"
              : "mt-2 text-sm text-muted"
          }
        >
          残り {med.stock.remaining}
          {med.stock.message && ` · ${med.stock.message}`}
        </p>
      )}
      {editingStock && (
        <StockEditor
          remaining={med.stock?.remaining ?? null}
          unitsPerDose={med.unitsPerDose}
          onSave={(stock, perDose) => onStock(med, stock, perDose)}
          onClose={() => setEditingStock(false)}
        />
      )}
      <div className="flex justify-end gap-2 mt-2">
        {!med.ended && !editingStock && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setEditingStock(true)}
          >
            {med.stock ? "残数を変更" : "残数を数える"}
          </Button>
        )}
        {onEdit && (
          <Button variant="outline" size="sm" onClick={() => onEdit(med)}>
            編集
          </Button>
        )}
        {onDelete && (
          <Button variant="ghost" size="sm" onClick={() => onDelete(med.id)}>
            削除
          </Button>
        )}
      </div>
    </Card>
  );
}
