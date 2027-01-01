import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/api-auth";
import { draftProfile } from "@/lib/assistant";
import { isGeminiConfigured } from "@/lib/gemini";
import { checkChatRateLimit } from "@/lib/rate-limit";

const schema = z.object({ text: z.string().trim().min(1).max(1000) });

/** Reads a self-introduction into form values for the person to check. */
export async function POST(req: Request) {
  const authResult = await requireUser();
  if ("error" in authResult) return authResult.error;

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }
  if (!isGeminiConfigured()) {
    return NextResponse.json({ error: "ai_unavailable" }, { status: 503 });
  }
  if (!checkChatRateLimit(authResult.userId).ok) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }
  try {
    return NextResponse.json(await draftProfile(parsed.data.text));
  } catch (e) {
    console.error("profile draft", e);
    return NextResponse.json({ error: "ai_unavailable" }, { status: 502 });
  }
}
