"use client";

import { Phone } from "lucide-react";
import { OfflineNote } from "@/components/OfflineNote";
import {
  CHECKED_ON,
  GROUPS,
  telHref,
  URGENT,
  type EmergencyContact,
} from "@/lib/emergency";
import { useTr } from "@/lib/i18n/use-tr";

function Source({ contact }: { contact: EmergencyContact }) {
  const { tr } = useTr();
  return (
    <a
      href={contact.source}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={tr("{0}の公式情報", tr(contact.name))}
      className="inline-block py-1 text-xs text-muted underline"
    >
      {tr("公式情報")}
    </a>
  );
}

/**
 * Opens without signing in and, once visited, without a connection.
 * Plain links instead of next/link: the saved copy must work on its own.
 */
export default function EmergencyPage() {
  const { tr } = useTr();
  return (
    <main className="mx-auto min-h-dvh max-w-md space-y-6 px-4 pb-10 pt-4">
      <div>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className="text-sm text-muted">
          {tr("← ホーム")}
        </a>
        <h1 className="mt-2 text-2xl font-bold">{tr("緊急の電話番号")}</h1>
      </div>

      <OfflineNote />

      <ul className="space-y-3">
        {URGENT.map((c, i) => (
          <li key={c.number}>
            <a
              href={telHref(c.number)}
              className={`flex items-center gap-4 rounded-2xl px-5 ${
                i === 0
                  ? "bg-alarm py-5 text-white"
                  : "border border-border bg-surface-elevated py-3"
              }`}
            >
              <span
                className={`w-28 font-display font-bold ${i === 0 ? "text-6xl" : "text-4xl"}`}
              >
                {c.number}
              </span>
              <span className="flex-1">
                <span className="block font-bold">{tr(c.name)}</span>
                <span className="block text-sm">{tr(c.note)}</span>
              </span>
              <Phone className="h-6 w-6 shrink-0" aria-hidden />
            </a>
          </li>
        ))}
      </ul>

      <section>
        <h2 className="text-lg font-bold">{tr("119で伝えること")}</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
          <li>{tr("「救急です」")}</li>
          <li>{tr("住所。わからないときは近くの大きな建物や交差点")}</li>
          <li>{tr("だれが、どうしたか。意識や呼吸はあるか")}</li>
          <li>{tr("年齢、持病、飲んでいる薬")}</li>
        </ul>
      </section>

      {GROUPS.map((group) => (
        <section key={group.title}>
          <h2 className="text-lg font-bold">{tr(group.title)}</h2>
          <ul className="mt-2 divide-y divide-border rounded-2xl border border-border bg-surface-elevated px-4">
            {group.contacts.map((c) => (
              <li key={c.number} className="py-3">
                <a
                  href={telHref(c.number)}
                  className="flex min-h-11 items-center justify-between gap-3"
                >
                  <span>
                    <span className="block text-sm">{tr(c.name)}</span>
                    <span className="block font-display text-2xl font-bold">
                      {c.number}
                    </span>
                  </span>
                  <Phone className="h-5 w-5 shrink-0 text-alarm" aria-hidden />
                </a>
                <p className="mt-1 text-sm text-muted">{tr(c.note)}</p>
                <Source contact={c} />
              </li>
            ))}
          </ul>
        </section>
      ))}

      <p className="text-sm">
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/hospitals" className="underline">
          {tr("近くの病院を探す")}
        </a>
      </p>
      <p className="text-xs text-muted">
        {tr(
          "番号と受付時間は{0}に各機関の公式ページで確認しました。変わることがあります。通話料がかかる番号もあります。",
          tr(CHECKED_ON)
        )}
      </p>
    </main>
  );
}
