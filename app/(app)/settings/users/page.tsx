"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  generateTemporaryPassword,
  MIN_PASSWORD_LENGTH,
} from "@/lib/passwords";
import { formatTokyo } from "@/lib/timezone";
import { useTr } from "@/lib/i18n/use-tr";

type User = {
  id: string;
  email: string;
  name: string | null;
  status: "active" | "disabled";
  mustChangePassword: boolean;
  lastLoginAt: string | null;
  isAdmin: boolean;
};

type Issued = { email: string; password: string };

async function send(url: string, method: string, body: object) {
  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new Error(data?.error ?? "失敗しました");
  }
}

export default function UsersPage() {
  const { tr } = useTr();
  const [users, setUsers] = useState<User[] | null>(null);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [issued, setIssued] = useState<Issued | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/users");
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      throw new Error(tr(data?.error ?? "読み込めませんでした"));
    }
    setUsers(await res.json());
  }, []);

  useEffect(() => {
    setPassword(generateTemporaryPassword());
    load().catch((e) => setError(tr(e.message)));
  }, [load]);

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await action();
      await load();
    } catch (e) {
      setError(e instanceof Error ? tr(e.message) : tr("失敗しました"));
    } finally {
      setBusy(false);
    }
  }

  function issue(next: Issued) {
    setIssued(next);
    setCopied(false);
    window.scrollTo({ top: 0 });
  }

  function create(e: React.FormEvent) {
    e.preventDefault();
    run(async () => {
      await send("/api/admin/users", "POST", { email, name, password });
      issue({ email, password });
      setEmail("");
      setName("");
      setPassword(generateTemporaryPassword());
    });
  }

  function toggle(user: User) {
    const disabling = user.status === "active";
    if (
      disabling &&
      !confirm(
        tr("{0} を無効にしますか？\nすぐにログアウトされ、服薬の通知も止まります。記録は残ります。", user.email)
      )
    ) {
      return;
    }
    run(() =>
      send(`/api/admin/users/${user.id}`, "PATCH", {
        status: disabling ? "disabled" : "active",
      })
    );
  }

  function resetPassword(user: User) {
    if (
      !confirm(
        tr("{0} に新しい初期パスワードを発行しますか？\n今のパスワードは使えなくなります。", user.email)
      )
    ) {
      return;
    }
    run(async () => {
      const next = generateTemporaryPassword();
      await send(`/api/admin/users/${user.id}`, "PATCH", { password: next });
      issue({ email: user.email, password: next });
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <Link href="/settings" className="text-sm text-muted">
          {tr("← 設定")}
        </Link>
        <h1 className="text-2xl font-bold mt-2">{tr("ユーザー管理")}</h1>
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-700 bg-red-50 p-3 rounded-lg">
          {error}
        </p>
      )}

      {issued && (
        <Card className="space-y-2 border-emerald-nut bg-emerald-50" role="status">
          <p className="font-semibold">{tr("ログイン情報を本人に伝えてください")}</p>
          <dl className="text-sm">
            <dt className="text-muted">ID</dt>
            <dd className="break-all font-mono">{issued.email}</dd>
            <dt className="mt-1 text-muted">{tr("初期パスワード")}</dt>
            <dd className="break-all font-mono">{issued.password}</dd>
          </dl>
          <p className="text-xs text-muted">
            {tr("このパスワードは、この画面を閉じると二度と表示されません。")}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                navigator.clipboard
                  .writeText(
                    tr("くらしノート\n{0}/login\nID: {1}\n初期パスワード: {2}\n※はじめてのログインで変更してください", window.location.origin, issued.email, issued.password)
                  )
                  .then(() => setCopied(true))
                  .catch(() => setError(tr("コピーできませんでした")))
              }
            >
              {copied ? tr("コピーしました") : tr("コピー")}
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setIssued(null)}>
              {tr("閉じる")}
            </Button>
          </div>
        </Card>
      )}

      <Card>
        <h2 className="font-semibold">{tr("ユーザーを追加")}</h2>
        <form onSubmit={create} className="mt-3 space-y-3">
          <label className="block text-sm font-medium">
            {tr("メールアドレス（ログインID）")}
            <Input
              type="email"
              autoComplete="off"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <label className="block text-sm font-medium">
            {tr("名前（任意）")}
            <Input
              autoComplete="off"
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label className="block text-sm font-medium">
            {tr("初期パスワード")}
            <Input
              className="font-mono"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              minLength={MIN_PASSWORD_LENGTH}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          <p className="text-xs text-muted">
            {tr("自動で作成した値です。変更もできますが、人ごとに別のものにしてください。")}
          </p>
          <Button type="submit" className="w-full" disabled={busy}>
            {tr("追加する")}
          </Button>
        </form>
      </Card>

      <section className="space-y-3">
        <h2 className="font-semibold">
          {tr("ユーザー一覧")}{users && `（${users.length}）`}
        </h2>
        {users?.map((user) => (
          <Card key={user.id} className="text-sm">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="break-all font-medium">{user.email}</p>
                <p className="text-muted">{user.name}</p>
              </div>
              <span
                className={
                  user.status === "active"
                    ? "shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-emerald-800"
                    : "shrink-0 rounded-full bg-slate-200 px-2 py-0.5 text-slate-700"
                }
              >
                {user.status === "active" ? tr("有効") : tr("無効")}
              </span>
            </div>
            <p className="mt-1 text-xs text-muted">
              {user.lastLoginAt
                ? tr("最終ログイン {0}", formatTokyo(new Date(user.lastLoginAt), "yyyy/MM/dd HH:mm"))
                : tr("ログイン記録なし")}
              {user.mustChangePassword && tr(" · 初期パスワード未変更")}
              {user.isAdmin && tr(" · 管理者")}
            </p>
            {!user.isAdmin && (
              <div className="mt-2 flex flex-wrap justify-end gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={busy}
                  aria-label={tr("{0} の初期パスワードを再発行", user.email)}
                  onClick={() => resetPassword(user)}
                >
                  {tr("パスワード再発行")}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={busy}
                  aria-label={tr(user.status === "active" ? "{0} を無効にする" : "{0} を有効にする", user.email)}
                  onClick={() => toggle(user)}
                >
                  {user.status === "active" ? tr("無効にする") : tr("有効にする")}
                </Button>
              </div>
            )}
          </Card>
        ))}
      </section>
    </div>
  );
}
