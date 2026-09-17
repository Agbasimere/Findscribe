import { GEMINI_QUOTA_USER_MESSAGE, isGeminiQuotaFailure } from "@findscribe/shared";
import { geminiApiKey, geminiModel } from "@/lib/ai/config";
import { AiError } from "@/lib/ai/errors";

const GEMINI_API = "https://generativelanguage.googleapis.com/v1beta";

type GeminiPart = { text?: string };
type GeminiCandidate = {
  content?: { parts?: GeminiPart[] };
  finishReason?: string;
};
type GeminiErrorBody = {
  error?: { message?: string; status?: string; code?: number };
};
type GeminiResponse = GeminiErrorBody & {
  candidates?: GeminiCandidate[];
};

export type GeminiTurn = {
  role: "user" | "assistant";
  content: string;
};

type GenerateRequest = {
  system: string;
  turns: GeminiTurn[];
  json?: boolean;
  schema?: object;
  temperature?: number;
  timeoutMs?: number;
};

function extractText(body: GeminiResponse): string {
  const parts = body.candidates?.[0]?.content?.parts ?? [];
  return parts
    .map((part) => part.text?.trim() ?? "")
    .filter(Boolean)
    .join("\n")
    .trim();
}

function parseJsonText(text: string): unknown {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const raw = (fenced?.[1] ?? text).trim();
  return JSON.parse(raw) as unknown;
}

function throwGeminiFailure(status: number, body: GeminiErrorBody): never {
  const message = body.error?.message ?? `Gemini request failed (${status}).`;
  if (isGeminiQuotaFailure({ httpStatus: status, message, rpcStatus: body.error?.status })) {
    throw new AiError(GEMINI_QUOTA_USER_MESSAGE, "QUOTA");
  }
  if (status === 401 || status === 403) {
    throw new AiError(message, "NEEDS_CREDENTIALS");
  }
  throw new AiError(message, "UNAVAILABLE");
}

async function generateContent(
  request: GenerateRequest,
  thinkingBudget: 0 | undefined,
): Promise<string> {
  const key = geminiApiKey();
  if (!key) {
    throw new AiError(
      "Add GEMINI_API_KEY in apps/web/.env.local (and `wrangler secret put GEMINI_API_KEY` for Cloudflare).",
      "NEEDS_CREDENTIALS",
    );
  }

  const generationConfig: Record<string, unknown> = {
    temperature: request.temperature ?? 0.35,
  };
  if (request.json) {
    generationConfig.responseMimeType = "application/json";
    if (request.schema) generationConfig.responseSchema = request.schema;
  }
  if (thinkingBudget === 0) generationConfig.thinkingConfig = { thinkingBudget: 0 };

  const response = await fetch(`${GEMINI_API}/models/${geminiModel()}:generateContent`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": key,
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: request.system }] },
      contents: request.turns.map((turn) => ({
        role: turn.role === "assistant" ? "model" : "user",
        parts: [{ text: turn.content }],
      })),
      generationConfig,
    }),
    signal: AbortSignal.timeout(request.timeoutMs ?? 45_000),
  });

  const body = (await response.json().catch(() => ({}))) as GeminiResponse;
  if (!response.ok) {
    const message = body.error?.message ?? "";
    if (thinkingBudget === 0 && message.toLowerCase().includes("thinking")) {
      throw new AiError(message, "INVALID");
    }
    throwGeminiFailure(response.status, body);
  }

  const text = extractText(body);
  if (!text) {
    throw new AiError("Gemini returned an empty payload.", "UNAVAILABLE");
  }
  return text;
}

async function generate(request: GenerateRequest): Promise<string> {
  try {
    return await generateContent(request, 0);
  } catch (error) {
    if (
      error instanceof AiError &&
      error.code === "INVALID" &&
      error.message.toLowerCase().includes("thinking")
    ) {
      return generateContent(request, undefined);
    }
    throw error;
  }
}

export async function geminiGenerateJson(request: {
  system: string;
  user: string;
  schema?: object;
  temperature?: number;
  timeoutMs?: number;
}): Promise<unknown> {
  const text = await generate({
    system: request.system,
    turns: [{ role: "user", content: request.user }],
    json: true,
    schema: request.schema,
    temperature: request.temperature,
    timeoutMs: request.timeoutMs,
  });
  try {
    return parseJsonText(text);
  } catch {
    throw new AiError("Gemini returned JSON that could not be parsed.", "INVALID");
  }
}

export async function geminiGenerateText(request: {
  system: string;
  turns: GeminiTurn[];
  temperature?: number;
  timeoutMs?: number;
}): Promise<string> {
  return generate({
    system: request.system,
    turns: request.turns,
    temperature: request.temperature ?? 0.5,
    timeoutMs: request.timeoutMs ?? 25_000,
  });
}
