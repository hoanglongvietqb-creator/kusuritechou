"use client";

import { useTr } from "@/lib/i18n/use-tr";
import { cn } from "@/lib/utils";

export type SheetDose = {
  time: string;
  title: string;
  status: string;
};

const STATUS_LABEL: Record<string, string> = {
  done: "服用済み",
  skipped: "飲まない",
  overdue: "遅れています",
  pending: "これから",
};

function Pocket({ status }: { status: string }) {
  if (status === "done") {
    // Pushed out: the foil behind the pocket is torn open.
    return (
      <svg viewBox="0 0 48 32" className="h-9 w-full" aria-hidden>
        <rect x="2" y="2" width="44" height="28" rx="14" fill="#c3d0d9" />
        <path
          d="M10 16 L13 9 L19 11 L24 7 L30 10 L36 9 L38 16 L35 23 L29 21 L24 25 L18 22 L12 23 Z"
          fill="#6c7f8e"
        />
        <path
          d="M17 16.5 L22 21 L31 12"
          fill="none"
          stroke="#fff"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (status === "skipped") {
    return (
      <svg viewBox="0 0 48 32" className="h-9 w-full" aria-hidden>
        <rect
          x="3"
          y="3"
          width="42"
          height="26"
          rx="13"
          fill="none"
          stroke="#7d8f9d"
          strokeWidth="2"
          strokeDasharray="4 4"
        />
        <path d="M18 16 H30" stroke="#7d8f9d" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }
  const late = status === "overdue";
  return (
    <svg viewBox="0 0 48 32" className="h-9 w-full" aria-hidden>
      <rect x="2" y="2" width="44" height="28" rx="14" fill="#f4f8fa" />
      <rect
        x="2"
        y="2"
        width="44"
        height="28"
        rx="14"
        fill="none"
        stroke={late ? "#b45309" : "#b9c7d1"}
        strokeWidth={late ? 3 : 1.5}
      />
      <path d="M24 8 H16 A8 8 0 0 0 16 24 H24 Z" fill="#be2a5b" />
      <path d="M24 8 H32 A8 8 0 0 1 32 24 H24 Z" fill="#f3c6d4" />
      <path
        d="M14 11.5 H32"
        stroke="#fff"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.7"
      />
    </svg>
  );
}

/** Today's doses drawn as a blister sheet: one pocket each, emptied as taken. */
export function BlisterSheet({ doses }: { doses: SheetDose[] }) {
  const { tr } = useTr();
  return (
    <ul className="grid grid-cols-5 gap-x-2 gap-y-3">
      {doses.map((dose, i) => (
        <li key={i}>
          <Pocket status={dose.status} />
          <span
            className={cn(
              "mt-1 block text-center text-xs",
              dose.status === "overdue"
                ? "font-semibold text-amber-800"
                : "text-foreground"
            )}
          >
            {dose.time}
          </span>
          <span className="sr-only">
            {dose.title} {tr(STATUS_LABEL[dose.status])}
          </span>
        </li>
      ))}
    </ul>
  );
}
