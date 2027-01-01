"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { NotebookText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { splitGuideLinks } from "@/lib/guide/links";
import { useLocale } from "@/lib/i18n/LocaleProvider";

type Message = {
  id?: string;
  role: "user" | "assistant";
  content: string;
};

function Answer({ content }: { content: string }) {
  const { text, links } = splitGuideLinks(content);
  return (
    <>
      {text}
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className="mt-2 flex min-h-11 items-center gap-2 rounded-xl border border-border bg-surface-elevated px-3 font-medium"
        >
          <NotebookText className="h-4 w-4 shrink-0 text-water-dark" aria-hidden />
          <span className="min-w-0">{link.title}</span>
        </Link>
      ))}
    </>
  );
}

export function ChatThread() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  // Sending waits for the history, which would otherwise replace the new message.
  const [ready, setReady] = useState(false);
  const { t } = useLocale();
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let current = true;
    // Other screens hand over a question; it is sent only when the person does.
    const question = new URLSearchParams(window.location.search).get("q");
    if (question) setInput(question.slice(0, 2000));
    fetch("/api/ai/chat")
      .then((r) => (r.ok ? r.json() : []))
      .then((data: Message[]) => {
        if (current) setMessages(data);
      })
      .catch(() => {})
      .finally(() => {
        if (current) setReady(true);
      });
    return () => {
      current = false;
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function send() {
    if (!input.trim() || loading || !ready) return;
    const userMsg = input.trim();
    setInput("");
    setMessages((m) => [...m, { role: "user", content: userMsg }]);
    setLoading(true);

    let assistant = "";
    setMessages((m) => [...m, { role: "assistant", content: "" }]);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMsg }),
      });

      if (!res.ok) {
        throw new Error(
          res.status === 429
            ? t.chat.limited
            : res.status === 503
              ? t.chat.unavailable
              : res.status === 502
                ? t.chat.busy
                : t.chat.failed
        );
      }

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      if (!reader) throw new Error(t.chat.failed);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        assistant += decoder.decode(value, { stream: true });
        setMessages((m) => {
          const copy = [...m];
          copy[copy.length - 1] = { role: "assistant", content: assistant };
          return copy;
        });
      }
    } catch (e) {
      // A dropped connection has only a technical message.
      const failure =
        e instanceof Error && !(e instanceof TypeError) ? e.message : t.chat.failed;
      setMessages((m) => {
        const copy = [...m];
        copy[copy.length - 1] = {
          role: "assistant",
          content: failure,
        };
        return copy;
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col h-[calc(100dvh-12rem)]">
      <div className="flex-1 overflow-y-auto space-y-3 pb-4">
        {messages.length === 0 && (
          <p className="text-sm text-muted text-center py-8">
            {t.chat.empty}
          </p>
        )}
        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2 text-sm ${
                m.role === "user"
                  ? "bg-violet-ai-dark text-white"
                  : "bg-slate-100 text-foreground"
              }`}
            >
              {m.role === "user" ? (
                m.content
              ) : m.content ? (
                <Answer content={m.content} />
              ) : (
                loading && "..."
              )}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
      <p className="text-[10px] text-muted mb-2">{t.chat.disclaimer}</p>
      <div className="flex gap-2">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t.chat.placeholder}
          onKeyDown={(e) => e.key === "Enter" && !e.nativeEvent.isComposing && send()}
          disabled={loading}
        />
        <Button variant="violet" className="shrink-0" onClick={send} disabled={loading || !ready}>
          {t.chat.send}
        </Button>
      </div>
    </div>
  );
}
