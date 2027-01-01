"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FOOD_TIMING_OPTIONS } from "@/lib/constants";
import type { FoodTiming } from "@/lib/db/schema";
import {
  MAX_INTERVAL_DAYS,
  WEEKDAYS,
  type DaySchedule,
} from "@/lib/med-schedule";
import { formatTokyo } from "@/lib/timezone";
import { cn } from "@/lib/utils";
import type { Medication } from "./MedCard";
import { useTr } from "@/lib/i18n/use-tr";

export type MedicationInput = DaySchedule & {
  name: string;
  dosage: string;
  scheduleTimes: string[];
  foodTiming: FoodTiming;
  contraindications?: string;
};

type Repeat = "daily" | "weekly" | "interval";

type MedicationFormProps = {
  initial?: Medication;
  onSubmit: (data: MedicationInput) => Promise<void>;
  onCancel: () => void;
};

export function MedicationForm({ initial, onSubmit, onCancel }: MedicationFormProps) {
  const { tr } = useTr();
  const [name, setName] = useState(initial?.name ?? "");
  const [dosage, setDosage] = useState(initial?.dosage ?? "");
  const [times, setTimes] = useState<string[]>(
    initial ? initial.scheduleTimes : ["08:00", "20:00"]
  );
  const [repeat, setRepeat] = useState<Repeat>(
    initial?.weekdays ? "weekly" : initial?.intervalDays ? "interval" : "daily"
  );
  const [weekdays, setWeekdays] = useState<number[]>(initial?.weekdays ?? []);
  const [intervalDays, setIntervalDays] = useState(
    String(initial?.intervalDays ?? 2)
  );
  const [startDate, setStartDate] = useState(
    initial ? (initial.startDate ?? "") : formatTokyo(new Date(), "yyyy-MM-dd")
  );
  const [endDate, setEndDate] = useState(initial?.endDate ?? "");
  const [error, setError] = useState<string | null>(null);
  const [foodTiming, setFoodTiming] = useState<FoodTiming>(
    initial?.foodTiming ?? "any"
  );
  const [contra, setContra] = useState(initial?.contraindications ?? "");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const scheduleTimes = times.filter(Boolean);
    if (scheduleTimes.length === 0) {
      setError(tr("服用時間を1つ以上設定してください"));
      return;
    }
    if (repeat === "weekly" && weekdays.length === 0) {
      setError(tr("飲む曜日を1つ以上選んでください"));
      return;
    }
    setLoading(true);
    try {
      await onSubmit({
        name,
        dosage,
        scheduleTimes,
        foodTiming,
        contraindications: contra || undefined,
        startDate: startDate || null,
        endDate: endDate || null,
        weekdays: repeat === "weekly" ? weekdays : null,
        intervalDays: repeat === "interval" ? Number(intervalDays) : null,
      });
    } catch (e) {
      setError(e instanceof Error ? tr(e.message) : tr("保存に失敗しました"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="text-sm font-medium">{tr("薬名")}</label>
        <Input value={name} onChange={(e) => setName(e.target.value)} required />
      </div>
      <div>
        <label className="text-sm font-medium">{tr("用量")}</label>
        <Input
          value={dosage}
          onChange={(e) => setDosage(e.target.value)}
          placeholder={tr("例: 1錠")}
          required
        />
      </div>
      <fieldset>
        <legend className="text-sm font-medium">{tr("服用時間")}</legend>
        <div className="space-y-2">
          {times.map((time, i) => (
            <div key={i} className="flex gap-2">
              <Input
                type="time"
                value={time}
                aria-label={tr("服用時間 {0}", i + 1)}
                onChange={(e) =>
                  setTimes(times.map((t, j) => (j === i ? e.target.value : t)))
                }
                required
              />
              <Button
                type="button"
                variant="ghost"
                className="shrink-0"
                aria-label={tr("服用時間 {0} を削除", i + 1)}
                onClick={() => setTimes(times.filter((_, j) => j !== i))}
              >
                {tr("削除")}
              </Button>
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={times.length >= 24}
            onClick={() => setTimes([...times, ""])}
          >
            {tr("時間を追加")}
          </Button>
        </div>
      </fieldset>
      <div className="space-y-2">
        <label htmlFor="med-repeat" className="text-sm font-medium">
          {tr("飲む日")}
        </label>
        <select
          id="med-repeat"
          className="flex h-11 w-full rounded-xl border border-border bg-surface-elevated px-3"
          value={repeat}
          onChange={(e) => setRepeat(e.target.value as Repeat)}
        >
          <option value="daily">{tr("毎日")}</option>
          <option value="weekly">{tr("曜日を選ぶ")}</option>
          <option value="interval">{tr("◯日ごと")}</option>
        </select>
        {repeat === "weekly" && (
          <div role="group" aria-label={tr("飲む曜日")} className="grid grid-cols-7 gap-1">
            {WEEKDAYS.map(({ value, label }) => {
              const selected = weekdays.includes(value);
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={selected}
                  className={cn(
                    "h-11 rounded-xl border text-sm font-medium",
                    selected
                      ? "border-rose-med-dark bg-rose-med-dark text-white"
                      : "border-border bg-surface-elevated"
                  )}
                  onClick={() =>
                    setWeekdays(
                      selected
                        ? weekdays.filter((d) => d !== value)
                        : [...weekdays, value]
                    )
                  }
                >
                  {tr(label)}
                </button>
              );
            })}
          </div>
        )}
        {repeat === "interval" && (
          <div className="flex items-center gap-2 text-sm">
            <Input
              type="number"
              inputMode="numeric"
              min={2}
              max={MAX_INTERVAL_DAYS}
              required
              className="w-20"
              aria-label={tr("何日ごと")}
              value={intervalDays}
              onChange={(e) => setIntervalDays(e.target.value)}
            />
            <span>{tr("日ごと（2 = 1日おき、開始日から数えます）")}</span>
          </div>
        )}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div className="min-w-0">
          <label htmlFor="med-start" className="text-sm font-medium">
            {tr("開始日")}
          </label>
          <Input
            id="med-start"
            type="date"
            value={startDate}
            required={repeat === "interval"}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>
        <div className="min-w-0">
          <label htmlFor="med-end" className="text-sm font-medium">
            {tr("終了日（任意）")}
          </label>
          <Input
            id="med-end"
            type="date"
            value={endDate}
            min={startDate || undefined}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
      </div>
      <div>
        <label className="text-sm font-medium">{tr("食事との関係")}</label>
        <select
          className="flex h-11 w-full rounded-xl border border-border bg-surface-elevated px-3"
          value={foodTiming}
          onChange={(e) => setFoodTiming(e.target.value as FoodTiming)}
        >
          {FOOD_TIMING_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {tr(o.label)}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="text-sm font-medium">{tr("併用注意")}</label>
        <Input
          value={contra}
          onChange={(e) => setContra(e.target.value)}
          placeholder={tr("例: 牛乳と同時服用不可")}
        />
      </div>
      {error && (
        <p role="alert" className="text-sm text-amber-700 bg-amber-50 p-2 rounded-lg">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <Button type="submit" variant="rose" disabled={loading} className="flex-1">
          {tr("保存")}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          {tr("キャンセル")}
        </Button>
      </div>
    </form>
  );
}
