import { describe, expect, it } from "vitest";
import {
  describeCapabilities,
  formatIntakeBrief,
  greetBack,
  hasRunnableSearch,
  isCapabilityAsk,
  isCasualOpen,
  isContentMission,
  isGreetingOnly,
  isLikelyNiche,
  keywordsFromIntake,
  looksLikeGreeting,
  parsePlatformChoice,
  parseServiceChoice,
  redirectToServices,
  shouldOfferServices,
} from "./chat-intake";
import { greetingForHour } from "./greeting";

describe("chat intake", () => {
  it("maps first-turn answers onto a service", () => {
    expect(parseServiceChoice("Find viral videos")).toBe("find");
    expect(parseServiceChoice("transcribe please")).toBe("transcribe");
    expect(parseServiceChoice("I want a template")).toBe("template");
  });

  it("maps platform answers", () => {
    expect(parsePlatformChoice("YouTube")).toBe("youtube");
    expect(parsePlatformChoice("ig")).toBe("instagram");
    expect(parsePlatformChoice("something else")).toBeNull();
  });

  it("joins niche and titles for search", () => {
    expect(
      keywordsFromIntake({
        step: "brief",
        niches: "personal finance",
        titles: "paycheck to wealth",
      }),
    ).toBe("personal finance paycheck to wealth");
  });

  it("does not treat a maths ask as a service pick", () => {
    expect(parseServiceChoice("Hello can you tackle this maths problem")).toBeNull();
    expect(parseServiceChoice("find the derivative of x squared")).toBeNull();
    expect(isContentMission("Hello can you tackle this maths problem")).toBe(false);
    expect(isContentMission("find the derivative of x squared")).toBe(false);
    expect(isContentMission("personal finance", { allowNiche: true })).toBe(true);
    expect(isContentMission("find viral personal finance videos")).toBe(true);
    expect(isContentMission("I want to design something", { allowNiche: true })).toBe(false);
    expect(isGreetingOnly("hello")).toBe(true);
    expect(looksLikeGreeting("Hey")).toBe(true);
    expect(looksLikeGreeting("Heyy")).toBe(true);
    expect(looksLikeGreeting("heya")).toBe(true);
    expect(looksLikeGreeting("What's up?")).toBe(true);
    expect(isCapabilityAsk("What can you do?")).toBe(true);
    expect(isCapabilityAsk("hey what can you do")).toBe(true);
    expect(isCapabilityAsk("I wanted to know what you do")).toBe(true);
    expect(isCapabilityAsk("what do you do")).toBe(true);
    expect(isLikelyNiche("I wanted to know what you do")).toBe(false);
    expect(isContentMission("I wanted to know what you do", { allowNiche: true })).toBe(false);
    expect(isCasualOpen("hey what's up")).toBe(true);
    expect(isCasualOpen("Hello can you tackle this maths problem")).toBe(false);
    expect(isLikelyNiche("Heyy")).toBe(false);
    expect(isLikelyNiche("personal finance")).toBe(true);
    expect(hasRunnableSearch("find viral personal finance videos")).toBe(true);
    expect(hasRunnableSearch("I want to find videos")).toBe(false);
    expect(hasRunnableSearch("hey what's up")).toBe(false);
    expect(hasRunnableSearch("Heyy")).toBe(false);
    expect(isContentMission("Heyy", { allowNiche: true })).toBe(false);
    expect(shouldOfferServices("What can you do?")).toBe(false);
    expect(shouldOfferServices("I want to design something")).toBe(true);
    expect(describeCapabilities()).not.toMatch(/which of those/i);
    expect(greetBack()).toMatch(/what can I do for you/i);
    expect(redirectToServices("Hello can you tackle this maths problem")).toMatch(/maths problems/);
    expect(redirectToServices("I want to design something")).toMatch(/design work/);
    expect(redirectToServices("I want to solve a mathematical problem")).toMatch(/maths problems/);
  });

  it("formats a locked brief for the transcript", () => {
    const text = formatIntakeBrief({
      step: "ready",
      service: "find",
      platform: "youtube",
      niches: "AI storytelling",
      minLikes: 1000,
      maxLikes: 50000,
      maxResults: 9,
      dateRange: "past_month",
    });
    expect(text).toContain("Find viral videos · YouTube");
    expect(text).toContain("Niche: AI storytelling");
    expect(text).toContain("Likes: 1K–50K");
    expect(text).toContain("Videos: 9");
  });
});

describe("time of day greeting", () => {
  it("follows morning, afternoon, and evening hours", () => {
    expect(greetingForHour(7).hello).toBe("Good morning");
    expect(greetingForHour(13).hello).toBe("Good afternoon");
    expect(greetingForHour(17).hello).toBe("Good afternoon");
    expect(greetingForHour(19).hello).toBe("Good evening");
    expect(greetingForHour(0).hello).toBe("Good evening");
    expect(greetingForHour(4).hello).toBe("Good evening");
  });
});
