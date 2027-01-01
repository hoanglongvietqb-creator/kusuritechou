import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/api-auth";
import { isPushConfigured, sendPushToUser } from "@/lib/push";
import { getTr } from "@/lib/i18n/server";

const schema = z.object({ endpoint: z.url() });

/** Sends a test notification to the device that asked for it. */
export async function POST(req: Request) {
  const authResult = await requireUser();
  if ("error" in authResult) return authResult.error;

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "この端末は通知に登録されていません" },
      { status: 400 }
    );
  }
  if (!isPushConfigured()) {
    return NextResponse.json(
      { error: "プッシュ通知はサーバーで未設定です" },
      { status: 503 }
    );
  }

  const { tr } = await getTr(authResult.userId);
  const { sent } = await sendPushToUser(
    authResult.userId,
    {
      title: tr("テスト通知"),
      body: tr("このように服薬の時間をお知らせします。"),
      url: "/medications",
      tag: "test",
    },
    parsed.data.endpoint
  );
  if (sent === 0) {
    return NextResponse.json(
      { error: "通知を送信できませんでした。もう一度「通知を許可する」をお試しください。" },
      { status: 502 }
    );
  }
  return NextResponse.json({ ok: true });
}
