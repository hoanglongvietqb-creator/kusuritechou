import "server-only";
import nodemailer from "nodemailer";
import { translate } from "@/lib/i18n/translate";
import type { Locale } from "@/lib/profile";

const trFor =
  (locale: Locale) =>
  (ja: string, ...args: (string | number)[]) =>
    translate(locale, ja, ...args);

function getTransporter() {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) {
    throw new Error("SMTP is not configured");
  }
  const port = parseInt(process.env.SMTP_PORT ?? "587", 10);
  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

function getFromAddress() {
  return process.env.EMAIL_FROM ?? "くらしノート <noreply@localhost>";
}

function getAuthUrl() {
  const url = process.env.AUTH_URL?.trim();
  if (url) {
    try {
      return new URL(url).origin;
    } catch {
      /* fall through */
    }
  }
  return "http://localhost:3000";
}

export function isEmailConfigured(): boolean {
  return !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** Paragraphs, then one link; the plain text carries the same. */
async function send(
  to: string,
  subject: string,
  paragraphs: string[],
  link: { label: string; url: string },
  after: string[] = []
) {
  const html = (lines: string[]) => lines.map((l) => `<p>${escapeHtml(l)}</p>`).join("\n");
  await getTransporter().sendMail({
    from: getFromAddress(),
    to,
    subject: `【くらしノート】${subject}`,
    text: [...paragraphs, `${link.label}: ${link.url}`, ...after].join("\n\n"),
    html: `${html(paragraphs)}
<p><a href="${escapeHtml(link.url)}">${escapeHtml(link.label)}</a></p>
${html(after)}`,
  });
}

export async function sendMedicationReminderEmail(
  to: string,
  locale: Locale,
  data: { medName: string; slotTime: string; type: "pre_dose" | "overdue_hourly" }
) {
  const tr = trFor(locale);
  const isPre = data.type === "pre_dose";
  await send(
    to,
    isPre ? tr("{0}の服薬予定（5分前）", data.slotTime) : tr("服薬の記録をお願いします"),
    [
      isPre
        ? tr("{0} の服用予定（{1}）まであと約5分です。", data.medName, data.slotTime)
        : tr("{0}（{1}）の服用がまだ記録されていません。", data.medName, data.slotTime),
    ],
    { label: tr("服薬ページを開く"), url: `${getAuthUrl()}/medications` }
  );
}

export async function sendLowStockEmail(
  to: string,
  locale: Locale,
  data: { medName: string; message: string }
) {
  const tr = trFor(locale);
  await send(
    to,
    tr("お薬が残り少なくなっています"),
    [
      `${data.medName}: ${data.message}`,
      tr("早めに受診や薬局での受け取りをご検討ください。"),
    ],
    { label: tr("残数を確認する"), url: `${getAuthUrl()}/medications` }
  );
}

export async function sendPasswordResetEmail(to: string, locale: Locale, token: string) {
  const tr = trFor(locale);
  await send(
    to,
    tr("パスワード再設定"),
    [
      tr("パスワード再設定のリクエストを受け付けました。"),
      tr("以下のリンクから新しいパスワードを設定してください（1時間有効）。"),
    ],
    {
      label: tr("パスワードを再設定する"),
      url: `${getAuthUrl()}/reset-password?token=${encodeURIComponent(token)}`,
    },
    [tr("心当たりがない場合は、このメールを無視してください。")]
  );
}
