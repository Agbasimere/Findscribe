import { parseServerEnv } from "@findscribe/shared/env";

export const DEFAULT_GEMINI_MODEL = "gemini-3.6-flash";

export function geminiApiKey(): string | undefined {
  return parseServerEnv(process.env).GEMINI_API_KEY;
}

export function geminiModel(): string {
  return parseServerEnv(process.env).GEMINI_MODEL ?? DEFAULT_GEMINI_MODEL;
}
