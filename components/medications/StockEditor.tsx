"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTr } from "@/lib/i18n/use-tr";

type StockEditorProps = {
  remaining: number | null;
  unitsPerDose: number;
  onSave: (stock: number | null, unitsPerDose: number) => Promise<void>;
  onClose: () => void;
};

export function StockEditor({
  remaining,
  unitsPerDose,
  onSave,
  onClose,
}: StockEditorProps) {
  const { tr } = useTr();
  const [current, setCurrent] = useState(String(remaining ?? ""));
  const [received, setReceived] = useState("");
  const [perDose, setPerDose] = useState(String(unitsPerDose));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function save(stock: number | null) {
    setBusy(true);
    setError("");
    try {
      await onSave(stock, Number(perDose));
      onClose();
    } catch (e) {
      setError(e instanceof Error ? tr(e.message) : tr("保存に失敗しました"));
      setBusy(false);
    }
  }

  const number = {
    type: "number",
    inputMode: "decimal",
    step: "any",
  } as const;

  return (
    <form
      className="mt-3 space-y-3 rounded-xl bg-surface p-3"
      onSubmit={(e) => {
        e.preventDefault();
        save(Number(current) + Number(received));
      }}
    >
      <div className="grid grid-cols-2 gap-2">
        <label className="text-sm">
          {tr("今ある数")}
          <Input
            {...number}
            min={0}
            max={9999}
            required
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
          />
        </label>
        <label className="text-sm">
          {tr("1回に飲む数")}
          <Input
            {...number}
            min={0.1}
            max={100}
            required
            value={perDose}
            onChange={(e) => setPerDose(e.target.value)}
          />
        </label>
      </div>
      <label className="block text-sm">
        {tr("新しく受け取った数（任意・足します）")}
        <Input
          {...number}
          min={0}
          max={9999}
          value={received}
          onChange={(e) => setReceived(e.target.value)}
        />
      </label>
      {error && (
        <p role="alert" className="text-sm text-amber-700">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" variant="rose" size="sm" disabled={busy}>
          {tr("保存")}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={busy}
          onClick={onClose}
        >
          {tr("キャンセル")}
        </Button>
        {remaining !== null && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-muted"
            disabled={busy}
            onClick={() => save(null)}
          >
            {tr("数えるのをやめる")}
          </Button>
        )}
      </div>
    </form>
  );
}
