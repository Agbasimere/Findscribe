/** User-facing copy when Gemini free-tier quota or rate limits are exhausted. */
export const GEMINI_QUOTA_USER_MESSAGE =
  "Gemini’s free quota is used up for now. FindScribe is not on a paid Google plan, so I can’t call the model until it resets. If you just sent several messages, wait a minute and try again. If it keeps happening, the daily free cap is gone until Google resets it (usually around midnight Pacific). YouTube search, captions, and the rule-based template pass still work.";

export function isGeminiQuotaFailure(input: {
  httpStatus: number;
  message?: string;
  rpcStatus?: string;
}): boolean {
  if (input.httpStatus === 429) return true;
  const blob = `${input.rpcStatus ?? ""} ${input.message ?? ""}`.toLowerCase();
  return (
    blob.includes("resource_exhausted") ||
    blob.includes("quota") ||
    blob.includes("rate limit") ||
    blob.includes("rate_limit") ||
    blob.includes("billing")
  );
}
