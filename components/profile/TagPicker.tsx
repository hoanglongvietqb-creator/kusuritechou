"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { MAX_TAGS, tagLabel, TAGS, type TagKind } from "@/lib/profile";
import { cn } from "@/lib/utils";

export function TagPicker({
  kind,
  value,
  onChange,
}: {
  kind: TagKind;
  value: string[];
  onChange: (value: string[]) => void;
}) {
  const { t, locale } = useLocale();
  const [text, setText] = useState("");
  const presets = Object.keys(TAGS[kind]);
  const options = [...presets, ...value.filter((v) => !presets.includes(v))];
  const full = value.length >= MAX_TAGS;

  function add() {
    const typed = text.trim();
    if (!typed || full) return;
    // "ラーメン" typed by hand is the same as the ready-made choice.
    const same = options.find(
      (o) => tagLabel(kind, o, locale).toLowerCase() === typed.toLowerCase()
    );
    const next = same ?? typed;
    if (!value.includes(next)) onChange([...value, next]);
    setText("");
  }

  return (
    <fieldset>
      <legend className="text-sm font-medium">{t.form[kind]}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((option) => {
          const on = value.includes(option);
          return (
            <button
              key={option}
              type="button"
              aria-pressed={on}
              disabled={!on && full}
              onClick={() =>
                onChange(on ? value.filter((v) => v !== option) : [...value, option])
              }
              className={cn(
                "min-h-11 max-w-full break-words rounded-full border px-4 text-sm disabled:opacity-50",
                on
                  ? "border-foreground bg-foreground text-white"
                  : "border-border bg-surface-elevated"
              )}
            >
              {tagLabel(kind, option, locale)}
            </button>
          );
        })}
      </div>
      <div className="mt-2 flex gap-2">
        <Input
          aria-label={`${t.form[kind]}: ${t.form.other}`}
          placeholder={t.form.other}
          maxLength={40}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            // Enter also confirms Japanese conversion; that must not add yet.
            if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
            e.preventDefault();
            add();
          }}
        />
        <Button type="button" variant="outline" disabled={!text.trim() || full} onClick={add}>
          {t.form.add}
        </Button>
      </div>
    </fieldset>
  );
}
