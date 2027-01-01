import "server-only";
import {
  ApiError,
  GoogleGenAI,
  ThinkingLevel,
  type Content,
  type FunctionDeclaration,
  type Part,
  type Schema,
} from "@google/genai";
import { promptFor } from "@/lib/i18n/server";
import type { Locale } from "@/lib/profile";

let client: GoogleGenAI | null = null;

function getClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured");
  }
  if (!client) {
    client = new GoogleGenAI({
      apiKey,
      // A busy model can hang for minutes; say so instead.
      httpOptions: { timeout: 45_000 },
    });
  }
  return client;
}

export function getGeminiModel() {
  return process.env.GEMINI_MODEL ?? "gemini-3.5-flash-lite";
}

export function isGeminiConfigured(): boolean {
  return !!process.env.GEMINI_API_KEY?.trim();
}

export async function generateText(prompt: string, systemInstruction?: string) {
  try {
    const ai = getClient();
    const response = await ai.models.generateContent({
      model: getGeminiModel(),
      contents: prompt,
      config: systemInstruction ? { systemInstruction } : undefined,
    });
    const text = response.text ?? "";
    if (!text.trim()) {
      throw new Error("Empty response from Gemini");
    }
    return text;
  } catch (e) {
    const message = e instanceof Error ? e.message : "Gemini API error";
    if (message.includes("API key") || message.includes("GEMINI")) {
      throw new Error("GEMINI_API_KEY is not configured");
    }
    throw new Error(`Gemini: ${message}`);
  }
}

export async function generateJson(
  prompt: string,
  systemInstruction: string
): Promise<unknown> {
  const response = await retryBusy(() =>
    getClient().models.generateContent({
      model: getGeminiModel(),
      contents: prompt,
      config: { systemInstruction, responseMimeType: "application/json" },
    })
  );
  return JSON.parse(response.text ?? "");
}

/** "High demand" (503) usually passes within seconds; a used-up limit (429) does not. */
async function retryBusy<T>(run: () => Promise<T>): Promise<T> {
  for (const wait of [1000, 2500]) {
    try {
      return await run();
    } catch (e) {
      if (!(e instanceof ApiError) || e.status !== 503) throw e;
      await new Promise((resolve) => setTimeout(resolve, wait));
    }
  }
  return run();
}

/** With a schema the answer is JSON text, otherwise plain text. */
export async function generateFromImage(options: {
  photo: { data: string; mimeType: string };
  prompt: string;
  systemInstruction: string;
  schema?: Schema;
}): Promise<string> {
  const response = await retryBusy(() =>
    getClient().models.generateContent({
      model: getGeminiModel(),
      contents: [
        { role: "user", parts: [{ inlineData: options.photo }, { text: options.prompt }] },
      ],
      config: {
        systemInstruction: options.systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        ...(options.schema && {
          responseMimeType: "application/json",
          responseSchema: options.schema,
        }),
      },
    })
  );
  const text = response.text?.trim();
  if (!text) throw new Error("Empty reply");
  return text;
}

const MAX_TOOL_ROUNDS = 3;

/** Streams the reply, running the tools the model asks for along the way. */
export async function* streamWithTools(options: {
  contents: Content[];
  systemInstruction: string;
  tools: FunctionDeclaration[];
  runTool: (
    name: string,
    args: Record<string, unknown>
  ) => Promise<Record<string, unknown>>;
}): AsyncGenerator<string> {
  const contents = [...options.contents];
  for (let round = 0; round <= MAX_TOOL_ROUNDS; round++) {
    const stream = await retryBusy(() =>
      getClient().models.generateContentStream({
        model: getGeminiModel(),
        contents,
        config: {
          systemInstruction: options.systemInstruction,
          // Without it the lite model writes exercises that have no right answer.
          thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
          // The last round has no tools, so it has to end in an answer.
          tools:
            round < MAX_TOOL_ROUNDS
              ? [{ functionDeclarations: options.tools }]
              : undefined,
        },
      })
    );
    // Sent back unchanged: newer models sign their parts and check them.
    const parts: Part[] = [];
    for await (const chunk of stream) {
      for (const part of chunk.candidates?.[0]?.content?.parts ?? []) {
        parts.push(part);
        if (part.text && !part.thought) yield part.text;
      }
    }
    const calls = parts.flatMap((p) => (p.functionCall ? [p.functionCall] : []));
    if (calls.length === 0) return;

    const responses: Part[] = [];
    for (const call of calls) {
      const name = call.name ?? "";
      responses.push({
        functionResponse: {
          id: call.id,
          name,
          response: await options.runTool(name, call.args ?? {}),
        },
      });
    }
    contents.push({ role: "model", parts }, { role: "user", parts: responses });
  }
}

export type MealImageAnalysis = {
  nameJa: string;
  calories: number;
  notes?: string;
};

const MEAL_VISION_SYSTEM = `あなたは栄養アシスタントです。食事の写真から日本語で推定してください。
JSONのみを返すこと:
{"nameJa": "料理名", "calories": 数値kcal, "notes": "分量の目安など短いメモ"}
caloriesは整数。不明な場合は一般的な1人前で推定。`;

export async function analyzeMealImage(
  base64: string,
  mimeType: string,
  locale: Locale = "ja"
): Promise<MealImageAnalysis> {
  const ai = getClient();
  const response = await ai.models.generateContent({
    model: getGeminiModel(),
    contents: [
      {
        role: "user",
        parts: [
          { inlineData: { mimeType, data: base64 } },
          {
            text: promptFor(
              locale,
              "この食事の名前（日本語）と推定カロリー（kcal）をJSONで返してください。"
            ),
          },
        ],
      },
    ],
    config: { systemInstruction: promptFor(locale, MEAL_VISION_SYSTEM) },
  });

  const raw = response.text ?? "";
  const jsonMatch = raw.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("Invalid JSON from vision model");

  const parsed = JSON.parse(jsonMatch[0]) as MealImageAnalysis;
  if (!parsed.nameJa || !parsed.calories) {
    throw new Error("Invalid meal analysis shape");
  }
  return {
    nameJa: parsed.nameJa,
    calories: Math.round(parsed.calories),
    notes: parsed.notes,
  };
}
