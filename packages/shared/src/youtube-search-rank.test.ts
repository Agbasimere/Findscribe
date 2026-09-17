import { describe, expect, it } from "vitest";
import type { NormalizedContent, NormalizedCreator } from "./types";
import { isLatinSearchQuery, pickYoutubeSearchResults } from "./youtube-search-rank";

function creator(id: string, handle = id): NormalizedCreator {
  return {
    ref: { provider: "youtube", sourceId: id },
    handle: `@${handle}`,
    displayName: handle,
    avatarUrl: "",
    subscriberCount: 10_000,
    videoCount: 40,
    viewCount: 1_000_000,
    verified: false,
    description: "",
    url: `https://www.youtube.com/@${handle}`,
  };
}

function video(input: {
  id: string;
  title: string;
  channel: string;
  views: number;
  likes?: number;
  comments?: number;
  language?: string;
  publishedAt?: string;
}): NormalizedContent {
  return {
    ref: { provider: "youtube", sourceId: input.id },
    title: input.title,
    description: "",
    publishedAt: input.publishedAt ?? "2026-09-01T00:00:00.000Z",
    durationSeconds: 720,
    viewCount: input.views,
    likeCount: input.likes ?? Math.round(input.views * 0.03),
    commentCount: input.comments ?? 200,
    thumbnailUrl: "",
    watchUrl: `https://www.youtube.com/watch?v=${input.id}`,
    creator: creator(input.channel),
    language: input.language,
  };
}

describe("youtube search ranking", () => {
  it("treats English keywords as a Latin query", () => {
    expect(isLatinSearchQuery("AI storytelling")).toBe(true);
    expect(isLatinSearchQuery("कहानी")).toBe(false);
  });

  it("drops Indic-script mega-hits when the query is English", () => {
    const picked = pickYoutubeSearchResults(
      [
        video({
          id: "hi1",
          title: "जिस बेटी को कमजोर समझा वही IAS बनकर लौटी",
          channel: "farm1",
          views: 8_000_000,
          language: "hi",
        }),
        video({
          id: "en1",
          title: "How AI is changing storytelling on YouTube",
          channel: "studio",
          views: 420_000,
          language: "en",
        }),
        video({
          id: "ur1",
          title: "Zimal Aur Azlan Ki Love Story",
          channel: "farm2",
          views: 7_700_000,
          language: "ur",
        }),
      ],
      { keywords: "AI storytelling", limit: 3 },
    );
    expect(picked.map((item) => item.ref.sourceId)).toEqual(["en1"]);
  });

  it("keeps local-language videos when the query is not English", () => {
    const picked = pickYoutubeSearchResults(
      [
        video({
          id: "hi1",
          title: "जिस बेटी को कमजोर समझा वही IAS बनकर लौटी",
          channel: "farm1",
          views: 8_000_000,
          language: "hi",
        }),
      ],
      { keywords: "आईएएस कहानी", limit: 3, preferEnglish: false },
    );
    expect(picked.map((item) => item.ref.sourceId)).toEqual(["hi1"]);
  });

  it("prefers a relevant English title over a generic high-view video", () => {
    const picked = pickYoutubeSearchResults(
      [
        video({
          id: "generic",
          title: "Crazy story time with friends",
          channel: "vlog",
          views: 3_000_000,
          language: "en",
        }),
        video({
          id: "fit",
          title: "Personal finance habits that actually build wealth",
          channel: "money",
          views: 180_000,
          language: "en",
        }),
      ],
      { keywords: "personal finance", limit: 1 },
    );
    expect(picked[0]?.ref.sourceId).toBe("fit");
  });

  it("spreads results across channels before repeating one creator", () => {
    const picked = pickYoutubeSearchResults(
      [
        video({ id: "a1", title: "AI storytelling part 1", channel: "same", views: 900_000, language: "en" }),
        video({ id: "a2", title: "AI storytelling part 2", channel: "same", views: 800_000, language: "en" }),
        video({ id: "b1", title: "Using AI to write better stories", channel: "other", views: 120_000, language: "en" }),
      ],
      { keywords: "AI storytelling", limit: 2 },
    );
    expect(picked.map((item) => item.ref.sourceId)).toEqual(["a1", "b1"]);
  });

  it("prefers proven videos over tiny-audience matches when both fit the query", () => {
    const picked = pickYoutubeSearchResults(
      [
        video({
          id: "tiny",
          title: "AI storytelling tutorial from scratch",
          channel: "new",
          views: 40,
          language: "en",
        }),
        video({
          id: "proven",
          title: "Cinematic AI storytelling for YouTube",
          channel: "studio",
          views: 210_000,
          language: "en",
        }),
      ],
      { keywords: "AI storytelling", limit: 1 },
    );
    expect(picked[0]?.ref.sourceId).toBe("proven");
  });
});
