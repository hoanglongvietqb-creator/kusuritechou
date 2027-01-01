import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { requireUser } from "@/lib/api-auth";
import { buildDaySummary } from "@/lib/day-summary";
import { buildLifeSummary } from "@/lib/life-store";
import { streamAssistant } from "@/lib/assistant";
import { getProfile } from "@/lib/profile-store";
import { checkChatRateLimit } from "@/lib/rate-limit";
import { db } from "@/lib/db";
import { chatMessages } from "@/lib/db/schema";

const schema = z.object({
  message: z.string().min(1).max(2000),
});

/** Enough for a short lesson or follow-up question. */
const HISTORY_LENGTH = 12;

export async function POST(req: Request) {
  const authResult = await requireUser();
  if ("error" in authResult) return authResult.error;

  const rate = checkChatRateLimit(authResult.userId);
  if (!rate.ok) {
    return NextResponse.json(
      { error: "1時間あたりの送信上限に達しました。しばらくお待ちください。" },
      { status: 429 }
    );
  }

  if (!process.env.GEMINI_API_KEY) {
    return NextResponse.json(
      { error: "AI機能は現在利用できません（APIキー未設定）" },
      { status: 503 }
    );
  }

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "入力が無効です" }, { status: 400 });
  }

  const userMessage = parsed.data.message;
  const profile = await getProfile(authResult.userId);
  const [summary, life, recent] = await Promise.all([
    buildDaySummary(authResult.userId),
    buildLifeSummary(authResult.userId, profile.prefecture),
    db
      .select({ role: chatMessages.role, content: chatMessages.content })
      .from(chatMessages)
      .where(eq(chatMessages.userId, authResult.userId))
      .orderBy(desc(chatMessages.createdAt))
      .limit(HISTORY_LENGTH),
  ]);

  const chunks = streamAssistant({
    userId: authResult.userId,
    profile,
    history: recent.reverse().filter((m) => m.content),
    message: userMessage,
    healthSummary: summary.text,
    lifeSummary: life,
  });
  // Waiting for the first words lets a busy or failing model be reported as such.
  let first: IteratorResult<string>;
  try {
    first = await chunks.next();
    if (first.done) throw new Error("Empty reply");
  } catch (e) {
    console.error("chat", e);
    return NextResponse.json({ error: "busy" }, { status: 502 });
  }

  await db.insert(chatMessages).values({
    userId: authResult.userId,
    role: "user",
    content: userMessage,
  });

  const encoder = new TextEncoder();
  let fullReply = first.value;

  const stream = new ReadableStream({
    async start(controller) {
      try {
        controller.enqueue(encoder.encode(fullReply));
        for await (const text of chunks) {
          fullReply += text;
          controller.enqueue(encoder.encode(text));
        }
        await db.insert(chatMessages).values({
          userId: authResult.userId,
          role: "assistant",
          content: fullReply,
        });
        controller.close();
      } catch (e) {
        console.error("chat", e);
        controller.error(e);
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache",
    },
  });
}

export async function GET() {
  const authResult = await requireUser();
  if ("error" in authResult) return authResult.error;

  const messages = await db
    .select()
    .from(chatMessages)
    .where(eq(chatMessages.userId, authResult.userId))
    .orderBy(desc(chatMessages.createdAt))
    .limit(40);

  return NextResponse.json(messages.reverse());
}
