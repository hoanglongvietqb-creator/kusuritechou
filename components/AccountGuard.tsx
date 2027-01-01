"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { signOutDevice } from "@/lib/sign-out";

type Account = { email: string; isAdmin: boolean };

const AccountContext = createContext<Account | null>(null);

export const useAccount = () => useContext(AccountContext);

/**
 * Sends people to the right place when their account is disabled or still has
 * its temporary password. The API enforces both; this only explains it.
 */
export function AccountGuard({ children }: { children: React.ReactNode }) {
  const [account, setAccount] = useState<Account | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    async function check() {
      try {
        const res = await fetch("/api/account");
        if (res.status === 401) {
          await signOutDevice();
          return;
        }
        if (!res.ok) throw new Error();
        const data = await res.json();
        if (data.mustChangePassword) {
          window.location.replace("/change-password");
          return;
        }
        setAccount(data);
        setFailed(false);
      } catch {
        setFailed(true);
      }
    }
    check();
    const onVisible = () => {
      if (document.visibilityState === "visible") check();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, []);

  if (!account) {
    return (
      <p className="text-muted text-center py-12">
        {failed
          ? "接続できませんでした。通信状況を確認して、開き直してください。"
          : "読み込み中..."}
      </p>
    );
  }
  return (
    <AccountContext.Provider value={account}>{children}</AccountContext.Provider>
  );
}
