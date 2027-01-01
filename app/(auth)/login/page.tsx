"use client";

import { signIn } from "next-auth/react";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardTitle } from "@/components/ui/card";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export default function LoginPage() {
  const router = useRouter();
  const { t } = useLocale();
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
          ? t.login.limited
          : res.code === "account_disabled"
            ? t.login.disabled
          : t.login.wrong
      );
      return;
    }
    router.push("/");
    router.refresh();
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-4">
      <div className="mb-4 flex justify-center">
        <LanguageSwitch />
      </div>
      <Card className="p-6">
        <CardTitle className="text-center mb-6">{t.appName}</CardTitle>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium">{t.login.email}</label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">{t.login.password}</label>
              <Link
                href="/forgot-password"
                className="text-xs text-violet-ai-dark underline"
              >
                {t.login.forgot}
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
            {t.login.submit}
          </Button>
        </form>
        <p className="text-center text-sm text-muted mt-4">
          {t.login.noAccount}
        </p>
      </Card>
      <Link
        href="/emergency"
        className="mt-4 flex min-h-12 items-center justify-center rounded-full border border-alarm text-sm font-medium text-alarm"
      >
        {t.home.emergency}
      </Link>
    </div>
  );
}
