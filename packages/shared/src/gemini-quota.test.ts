import { describe, expect, it } from "vitest";
import { GEMINI_QUOTA_USER_MESSAGE, isGeminiQuotaFailure } from "./gemini-quota";

describe("Gemini quota detection", () => {
  it("treats 429 and RESOURCE_EXHAUSTED as quota", () => {
    expect(isGeminiQuotaFailure({ httpStatus: 429 })).toBe(true);
    expect(
      isGeminiQuotaFailure({
        httpStatus: 403,
        rpcStatus: "RESOURCE_EXHAUSTED",
        message: "You exceeded your current quota",
      }),
    ).toBe(true);
  });

  it("does not treat an invalid API key as quota", () => {
    expect(
      isGeminiQuotaFailure({
        httpStatus: 400,
        rpcStatus: "INVALID_ARGUMENT",
        message: "API key not valid. Please pass a valid API key.",
      }),
    ).toBe(false);
  });

  it("tells the user we are staying off paid billing", () => {
    expect(GEMINI_QUOTA_USER_MESSAGE).toMatch(/not on a paid Google plan/i);
    expect(GEMINI_QUOTA_USER_MESSAGE.toLowerCase()).not.toContain("enable billing");
  });
});
