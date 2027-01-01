"use client";

import { useEffect, useState } from "react";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { MIN_PASSWORD_LENGTH } from "@/lib/passwords";
import { signOutDevice } from "@/lib/sign-out";
import { useTr } from "@/lib/i18n/use-tr";

export default function ChangePasswordPage() {
  const { tr } = useTr();
  const [account, setAccount] = useState<{
    email: string;
    mustChangePassword: boolean;
  } | null>(null);
  const [current, setCurrent] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/account")
      .then(async (res) => {
        if (res.status === 401) return signOutDevice();
        if (!res.ok) throw new Error();
        setAccount(await res.json());
      })
      .catch(() =>
        setError(tr("接続できませんでした。通信状況を確認して、開き直してください。"))
      );
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password !== confirm) {
      setError(tr("新しいパスワードが一致しません"));
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/account/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: current,
          newPassword: password,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setError(tr(data?.error ?? "変更に失敗しました"));
        setBusy(false);
        return;
      }
      // The change ended every session, including this one.
      const result = await signIn("credentials", {
        email: account?.email,
        password,
        redirect: false,
      });
      window.location.replace(result?.error ? "/login" : "/");
    } catch {
      setError(tr("変更に失敗しました。通信状況を確認してください。"));
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-4">
      <Card className="p-6">
        <CardTitle className="text-center">{tr("パスワードの変更")}</CardTitle>
        {account?.mustChangePassword && (
          <p className="mt-2 text-sm text-muted">
            {tr("はじめてのログインです。初期パスワードを、自分だけが知っているものに変更してください。")}
          </p>
        )}
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            type="email"
            autoComplete="username"
            value={account?.email ?? ""}
            readOnly
            hidden
          />
          <label className="block text-sm font-medium">
            {account?.mustChangePassword
              ? tr("初期パスワード")
              : tr("今のパスワード")}
            <Input
              type="password"
              autoComplete="current-password"
              required
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
            />
          </label>
          <label className="block text-sm font-medium">
            {tr("新しいパスワード（{0}文字以上）", MIN_PASSWORD_LENGTH)}
            <Input
              type="password"
              autoComplete="new-password"
              minLength={MIN_PASSWORD_LENGTH}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          <label className="block text-sm font-medium">
            {tr("新しいパスワード（確認）")}
            <Input
              type="password"
              autoComplete="new-password"
              required
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
          </label>
          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}
          <Button type="submit" className="w-full" disabled={busy || !account}>
            {tr("変更する")}
          </Button>
          <Button
            type="button"
            variant="ghost"
            className="w-full"
            disabled={busy}
            onClick={() =>
              account?.mustChangePassword
                ? signOutDevice()
                : window.location.replace("/settings")
            }
          >
            {account?.mustChangePassword ? tr("ログアウト") : tr("キャンセル")}
          </Button>
        </form>
      </Card>
    </div>
  );
}
