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
import type { FoodTiming } from "@/lib/db/schema";
import { AlertTriangle, Check } from "lucide-react";

export type Dose = {
  date: string;
  time: string;
  at: string;
  takenAt: string | null;
  logId: string | null;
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
  foodTiming: FoodTiming;
  contraindications: string | null;
};

type MedCardProps = {
  med: Medication;
  onCheckIn: (med: Medication, dose: Dose) => Promise<void>;
  onUndo: (med: Medication, dose: Dose) => Promise<void>;
  onEdit?: (med: Medication) => void;
  onDelete?: (id: string) => void;
};

function doseLabel(dose: Dose) {
  const today = formatTokyo(new Date(), "yyyy-MM-dd");
  if (dose.date < today) return `昨日 ${dose.time}`;
  if (dose.date > today) return `明日 ${dose.time}`;
  return dose.time;
}

export function MedCard({
  med,
  onCheckIn,
  onUndo,
  onEdit,
  onDelete,
}: MedCardProps) {
  const [loading, setLoading] = useState(false);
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
          return (
            <li
              key={`${dose.date}-${dose.time}`}
              className="flex items-center justify-between gap-2 py-2"
            >
              <span className="font-medium">{label}</span>
              {dose.takenAt ? (
                <span className="flex items-center gap-1 text-sm text-emerald-nut-dark">
                  <Check className="h-4 w-4" aria-hidden />
                  {formatTokyo(new Date(dose.takenAt), "HH:mm")} 服用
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
              ) : (
                <Button
                  variant="rose"
                  disabled={loading}
                  aria-label={`${med.name} ${label}を服用済みにする`}
                  onClick={() => run(() => onCheckIn(med, dose))}
                >
                  服用済みにする
                </Button>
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
      <div className="flex justify-end gap-2 mt-2">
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
