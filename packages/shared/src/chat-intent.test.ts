import { describe, expect, it } from "vitest";
import { classifyChatIntent, keywordsFromPrompt } from "./chat-intent";

describe("chat search intent", () => {
  it("turns a niche request into a YouTube video search, not a creators page", () => {
    const plan = classifyChatIntent("Okay could find me youtube niches on AI storytelling");
    expect(plan.kind).toBe("search");
    expect(keywordsFromPrompt("Okay could find me youtube niches on AI storytelling")).toBe(
      "AI storytelling",
    );
  });

  it("keeps creator lookups separate", () => {
    expect(classifyChatIntent("Find YouTube creators in the faceless SaaS niche").kind).toBe(
      "creators",
    );
  });

  it("reads a date range from the prompt", () => {
    const plan = classifyChatIntent(
      "Find viral YouTube videos about personal finance from the past month",
    );
    expect(plan.kind).toBe("search");
    expect(plan.dateRange).toBe("past_month");
    expect(plan.keywords).toMatch(/personal finance/i);
  });
});
