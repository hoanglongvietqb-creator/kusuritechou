"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FOOD_TIMING_OPTIONS } from "@/lib/constants";
import type { FoodTiming } from "@/lib/db/schema";
import type { Medication } from "./MedCard";

type MedicationFormProps = {
  initial?: Medication;
  onSubmit: (data: {
    name: string;
    dosage: string;
    scheduleTimes: string[];
    foodTiming: FoodTiming;
    contraindications?: string;
  }) => Promise<void>;
  onCancel: () => void;
};

export function MedicationForm({ initial, onSubmit, onCancel }: MedicationFormProps) {
  const [name, setName] = useState(initial?.name ?? "");
  const [dosage, setDosage] = useState(initial?.dosage ?? "");
  const [times, setTimes] = useState<string[]>(
    initial ? initial.scheduleTimes : ["08:00", "20:00"]
  );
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
      setError("服用時間を1つ以上設定してください");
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
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "保存に失敗しました");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="text-sm font-medium">薬名</label>
        <Input value={name} onChange={(e) => setName(e.target.value)} required />
      </div>
      <div>
        <label className="text-sm font-medium">用量</label>
        <Input
          value={dosage}
          onChange={(e) => setDosage(e.target.value)}
          placeholder="例: 1錠"
          required
        />
      </div>
      <fieldset>
        <legend className="text-sm font-medium">服用時間</legend>
        <div className="space-y-2">
          {times.map((time, i) => (
            <div key={i} className="flex gap-2">
              <Input
                type="time"
                value={time}
                aria-label={`服用時間 ${i + 1}`}
                onChange={(e) =>
                  setTimes(times.map((t, j) => (j === i ? e.target.value : t)))
                }
                required
              />
              <Button
                type="button"
                variant="ghost"
                aria-label={`服用時間 ${i + 1} を削除`}
                onClick={() => setTimes(times.filter((_, j) => j !== i))}
              >
                削除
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
            時間を追加
          </Button>
        </div>
      </fieldset>
      <div>
        <label className="text-sm font-medium">食事との関係</label>
        <select
          className="flex h-11 w-full rounded-xl border border-border bg-surface-elevated px-3"
          value={foodTiming}
          onChange={(e) => setFoodTiming(e.target.value as FoodTiming)}
        >
          {FOOD_TIMING_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="text-sm font-medium">併用注意</label>
        <Input
          value={contra}
          onChange={(e) => setContra(e.target.value)}
          placeholder="例: 牛乳と同時服用不可"
        />
      </div>
      {error && (
        <p role="alert" className="text-sm text-amber-700 bg-amber-50 p-2 rounded-lg">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <Button type="submit" variant="rose" disabled={loading} className="flex-1">
          保存
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          キャンセル
        </Button>
      </div>
    </form>
  );
}
