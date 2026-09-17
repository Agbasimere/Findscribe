import { describe, expect, it } from "vitest";
import { parsePublicEnv, parseServerEnv, SERVER_ONLY_ENV_KEYS } from "./env";

describe("env schema", () => {
  it("applies local defaults without secrets", () => {
    const env = parsePublicEnv({
      NEXT_PUBLIC_APP_URL: "http://localhost:3000",
    });
    expect(env.NEXT_PUBLIC_APP_NAME).toBe("Lisa");
    expect(env.NEXT_PUBLIC_FIREBASE_API_KEY).toBeUndefined();
  });

  it("treats empty secret strings as unset", () => {
    const env = parseServerEnv({
      NEXT_PUBLIC_APP_URL: "http://localhost:3000",
      OPENAI_API_KEY: "",
      GEMINI_API_KEY: "",
      GEMINI_MODEL: "",
      STRIPE_SECRET_KEY: "",
      YOUTUBE_API_KEY: "",
    });
    expect(env.OPENAI_API_KEY).toBeUndefined();
    expect(env.GEMINI_API_KEY).toBeUndefined();
    expect(env.GEMINI_MODEL).toBeUndefined();
    expect(env.STRIPE_SECRET_KEY).toBeUndefined();
    expect(env.YOUTUBE_API_KEY).toBeUndefined();
  });

  it("defaults starter credits to 15", () => {
    const env = parseServerEnv({
      NEXT_PUBLIC_APP_URL: "http://localhost:3000",
    });
    expect(env.STARTER_CREDITS).toBe(15);
    expect(env.CREDIT_COST_SEARCH).toBe(1);
    expect(env.GUEST_FREE_ACTIONS).toBe(2);
  });

  it("keeps server secrets off the public prefix list", () => {
    for (const key of SERVER_ONLY_ENV_KEYS) {
      expect(key.startsWith("NEXT_PUBLIC_")).toBe(false);
    }
  });
});
