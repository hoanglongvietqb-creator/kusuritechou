import Link from "next/link";
import { ChevronRight } from "lucide-react";

export type Row = { href: string; title: string; note: string };

export function LinkList({ rows }: { rows: Row[] }) {
  return (
    <ul className="divide-y divide-border rounded-2xl border border-border bg-surface-elevated">
      {rows.map((row) => (
        <li key={row.href}>
          <Link href={row.href} className="flex min-h-14 items-center gap-3 px-4 py-3">
            <span className="min-w-0 flex-1">
              <span className="block font-medium">{row.title}</span>
              <span className="block text-sm text-muted">{row.note}</span>
            </span>
            <ChevronRight className="h-4 w-4 shrink-0 text-muted" aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  );
}
