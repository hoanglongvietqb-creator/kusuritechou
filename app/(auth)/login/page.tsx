"use client";

import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardTitle } from "@/components/ui/card";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
    setLoading(false);
    if (res?.error) {
      setError(
        res.code === "rate_limited"
          ? "ログインの試行回数が多すぎます。15分ほど待ってから、もう一度お試しください。"
          : res.code === "account_disabled"
            ? "このアカウントは現在無効です。管理者にご連絡ください。"
          : "メールまたはパスワードが正しくありません"
      );
      return;
    }
    router.push("/");
    router.refresh();
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-4">
      <Card className="p-6">
        <CardTitle className="text-center mb-6">クスリ飲み手帳</CardTitle>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium">メール</label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">パスワード</label>
              <Link
                href="/forgot-password"
                className="text-xs text-violet-ai-dark underline"
              >
                お忘れですか？
              </Link>
            </div>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button type="submit" className="w-full" disabled={loading}>
            ログイン
          </Button>
        </form>
        <p className="text-center text-sm text-muted mt-4">
          アカウントの発行は管理者にご連絡ください
        </p>
      </Card>
      <Link
        href="/emergency"
        className="mt-4 flex min-h-12 items-center justify-center rounded-full border border-alarm text-sm font-medium text-alarm"
      >
        緊急の電話番号
      </Link>
    </div>
  );
}
