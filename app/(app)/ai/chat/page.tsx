"use client";

import { ChatThread } from "@/components/ai/ChatThread";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export default function ChatPage() {
  const { t } = useLocale();
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t.chat.title}</h1>
      <ChatThread />
    </div>
  );
}
