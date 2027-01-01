"use client";

import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  enablePush,
  getPushState,
  sendTestPush,
  type PushState,
} from "@/lib/push-client";
import { useTr } from "@/lib/i18n/use-tr";

const HELP: Partial<Record<PushState, string>> = {
  off: "服用時間になると、スマホの画面に通知でお知らせします。「服用済み」にするまでくり返します。",
  install:
    "iPhoneでは、共有ボタン →「ホーム画面に追加」をして、追加したアイコンからアプリを開くと通知を使えます。",
  denied:
    "通知がブロックされています。スマホの設定でこのアプリの通知を許可してから、開き直してください。",
  unsupported: "このブラウザは画面への通知に対応していません。",
  on: "この端末への通知は有効です。",
};

/** With `hideWhenOn`, acts as a banner that disappears once push works. */
export function PushSetup({ hideWhenOn = false }: { hideWhenOn?: boolean }) {
  const { tr } = useTr();
  const [state, setState] = useState<PushState>("loading");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    getPushState()
      .then(setState)
      .catch(() => setState("off"));
  }, []);

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setMessage("");
    try {
      await action();
    } catch (e) {
      setMessage(e instanceof Error ? tr(e.message) : tr("エラーが発生しました"));
    } finally {
      setBusy(false);
    }
  }

  if (state === "loading" || (hideWhenOn && state === "on" && !message)) {
    return null;
  }

  return (
    <Card className="space-y-3 border-rose-med/40">
      <div className="flex gap-3">
        <Bell className="h-5 w-5 shrink-0 text-rose-med-dark" aria-hidden />
        <div>
          <p className="text-sm font-medium">{tr("スマホの画面に通知")}</p>
          <p className="text-sm text-muted mt-1">{tr(HELP[state] ?? "")}</p>
        </div>
      </div>
      {state === "off" && (
        <Button
          variant="rose"
          className="w-full"
          disabled={busy}
          onClick={() =>
            run(async () => {
              const next = await enablePush();
              setState(next);
              if (next === "on") {
                await sendTestPush();
                setMessage(tr("テスト通知を送りました。画面に表示されれば設定完了です。"));
              }
            })
          }
        >
          {tr("通知を許可する")}
        </Button>
      )}
      {state === "on" && (
        <Button
          variant="outline"
          className="w-full"
          disabled={busy}
          onClick={() =>
            run(async () => {
              await sendTestPush();
              setMessage(
                tr("テスト通知を送りました。表示されない場合は、スマホの通知設定や集中モードを確認してください。")
              );
            })
          }
        >
          {tr("テスト通知を送る")}
        </Button>
      )}
      {message && (
        <p role="status" className="text-sm">
          {message}
        </p>
      )}
    </Card>
  );
}
