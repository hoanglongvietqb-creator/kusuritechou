import { AccountGuard } from "@/components/AccountGuard";

export default function WelcomeLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto min-h-dvh max-w-md px-4 py-8">
      <AccountGuard>{children}</AccountGuard>
    </main>
  );
}
