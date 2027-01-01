import { NextResponse } from "next/server";
import { requireUser } from "@/lib/api-auth";
import { isGeminiConfigured } from "@/lib/gemini";
import { getProfile } from "@/lib/profile-store";
import { checkSnapRateLimit } from "@/lib/rate-limit";
import { MAX_QUESTION, threadSchema } from "@/lib/snap";
import { askAboutPhoto, readPhoto } from "@/lib/snap-ai";

export const maxDuration = 60;

/** The page sends a reduced JPEG, far below this. */
const MAX_BYTES = 4 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

function parseThread(value: FormDataEntryValue | null) {
  try {
    return threadSchema.safeParse(JSON.parse(String(value ?? "[]")));
  } catch {
    return threadSchema.safeParse(null);
  }
}

/** Explains a photo, or answers a question about it. The photo is not stored. */
export async function POST(req: Request) {
  const authResult = await requireUser();
  if ("error" in authResult) return authResult.error;
  if (!isGeminiConfigured()) return fail("unavailable", 503);

  const form = await req.formData().catch(() => null);
  const file = form?.get("image");
  if (!form || !(file instanceof File) || !TYPES.includes(file.type) || file.size > MAX_BYTES) {
    return fail("invalid", 400);
  }
  const question = String(form.get("question") ?? "").trim();
  const thread = parseThread(form.get("thread"));
  if (question.length > MAX_QUESTION || !thread.success) return fail("invalid", 400);

  if (!checkSnapRateLimit(authResult.userId).ok) return fail("limited", 429);

  const profile = await getProfile(authResult.userId);
  const photo = {
    data: Buffer.from(await file.arrayBuffer()).toString("base64"),
    mimeType: file.type,
  };
  try {
    if (question) {
      const summary = String(form.get("summary") ?? "").slice(0, 2000);
      return NextResponse.json({
        answer: await askAboutPhoto(photo, profile, summary, thread.data, question),
      });
    }
    const snap = await readPhoto(photo, profile, form.get("as") === "garbage");
    return snap ? NextResponse.json(snap) : fail("unreadable", 422);
  } catch (e) {
    // The message only: the request itself holds the photo.
    console.error("snap", e instanceof Error ? e.message : "unknown");
    return fail("busy", 502);
  }
}
