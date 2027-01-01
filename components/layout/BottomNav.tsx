"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CircleUser, Compass, HeartPulse, Home, Sparkles } from "lucide-react";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { cn } from "@/lib/utils";

const navItems = [
  { key: "today", href: "/", icon: Home },
  { key: "life", href: "/life", also: ["/snap"], icon: Compass, color: "text-water-dark" },
  {
    key: "health",
    href: "/health",
    // These keep their own addresses, which notifications link to.
    also: ["/medications", "/hydration", "/diet", "/nutrition", "/hospitals", "/ai/ai-report"],
    icon: HeartPulse,
    color: "text-rose-med-dark",
  },
  { key: "ai", href: "/ai/chat", icon: Sparkles, color: "text-violet-ai-dark" },
  {
    key: "me",
    href: "/me",
    also: ["/settings"],
    icon: CircleUser,
    color: "text-emerald-nut-dark",
  },
] as const;

const isUnder = (path: string, base: string) =>
  path === base || path.startsWith(`${base}/`);

export function BottomNav() {
  const pathname = usePathname();
  const { t } = useLocale();

  return (
    <nav className="print:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-surface-elevated/95 backdrop-blur safe-bottom">
      <div className="mx-auto flex max-w-md items-center justify-around px-2 py-2">
        {navItems.map((item) => {
          const { key, href, icon: Icon } = item;
          const active =
            href === "/"
              ? pathname === "/"
              : isUnder(pathname, href) ||
                ("also" in item && item.also.some((p) => isUnder(pathname, p)));
          const color = "color" in item ? item.color : undefined;
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-w-14 flex-col items-center gap-0.5 rounded-xl text-[11px] font-medium",
                active ? color || "text-foreground" : "text-muted"
              )}
            >
              <span
                className={cn(
                  "flex h-8 w-14 items-center justify-center rounded-full transition-colors",
                  active && "bg-foil"
                )}
              >
                <Icon
                  className="h-5 w-5"
                  strokeWidth={active ? 2.5 : 2}
                  aria-hidden
                />
              </span>
              <span>{t.nav[key]}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
