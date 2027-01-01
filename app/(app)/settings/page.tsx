"use client";

import { useState } from "react";
import Link from "next/link";
import { Bell, ChevronRight, Users } from "lucide-react";
import { useAccount } from "@/components/AccountGuard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { signOutDevice } from "@/lib/sign-out";

export default function SettingsPage() {
  const account = useAccount();
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [password, setPassword] = useState("");
  const [signOutError, setSignOutError] = useState("");
  const [deleteError, setDeleteError] = useState("");

  async function handleSignOut() {
    setBusy(true);
    setSignOutError("");
    try {
      await signOutDevice();
    } catch {
      setSignOutError("ログアウトできませんでした。通信状況を確認してください。");
      setBusy(false);
    }
  }

  async function handleDelete(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setDeleteError("");
    try {
      const res = await fetch("/api/account", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setDeleteError(data?.error ?? "削除に失敗しました");
        setBusy(false);
        return;
      }
    } catch {
      setDeleteError("削除に失敗しました。通信状況を確認してください。");
      setBusy(false);
      return;
    }
    await handleSignOut();
  }

  return (
    <div className="space-y-6">
      <div>
        <Link href="/me" className="text-sm text-muted">
          ← 自分
        </Link>
        <h1 className="text-2xl font-bold mt-2">設定</h1>
      </div>

      <Link href="/settings/notifications" className="block">
        <Card className="flex items-center gap-3">
          <Bell className="h-5 w-5 text-rose-med-dark" aria-hidden />
          <span className="flex-1 text-sm font-medium">通知設定</span>
          <ChevronRight className="h-4 w-4 text-muted" aria-hidden />
        </Card>
      </Link>

      {account?.isAdmin && (
        <Link href="/settings/users" className="block">
          <Card className="flex items-center gap-3">
            <Users className="h-5 w-5 text-rose-med-dark" aria-hidden />
            <span className="flex-1 text-sm font-medium">ユーザー管理</span>
            <ChevronRight className="h-4 w-4 text-muted" aria-hidden />
          </Card>
        </Link>
      )}

      <Card className="space-y-3">
        <h2 className="font-semibold">アカウント</h2>
        {account && (
          <p className="text-sm text-muted break-all">{account.email}</p>
        )}
        <Link
          href="/change-password"
          className="block text-sm text-rose-med-dark underline"
        >
          パスワードを変更
        </Link>
        <Button
          variant="outline"
          className="w-full"
          disabled={busy}
          onClick={handleSignOut}
        >
          ログアウト
        </Button>
        <p className="text-xs text-muted">
          ログアウトすると、この端末へのプッシュ通知も止まります。
        </p>
        {signOutError && (
          <p role="alert" className="text-sm text-red-600">
            {signOutError}
          </p>
        )}
      </Card>

      <Card className="space-y-3">
        <h2 className="font-semibold">アカウントの削除</h2>
        <p className="text-sm text-muted">
          薬・服薬履歴・水分・食事・AIの記録がすべて削除されます。元に戻すことはできません。
        </p>
        {confirming ? (
          <form onSubmit={handleDelete} className="space-y-3">
            <div>
              <label htmlFor="delete-password" className="text-sm font-medium">
                確認のためパスワードを入力してください
              </label>
              <Input
                id="delete-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {deleteError && (
              <p role="alert" className="text-sm text-red-600">
                {deleteError}
              </p>
            )}
            <div className="flex gap-2">
              <Button
                type="submit"
                className="flex-1 bg-red-700 hover:bg-red-800"
                disabled={busy}
              >
                完全に削除する
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={busy}
                onClick={() => {
                  setConfirming(false);
                  setPassword("");
                  setDeleteError("");
                }}
              >
                キャンセル
              </Button>
            </div>
          </form>
        ) : (
          <Button
            variant="outline"
            className="w-full text-red-700"
            disabled={busy}
            onClick={() => setConfirming(true)}
          >
            アカウントを削除する
          </Button>
        )}
      </Card>
    </div>
  );
}
