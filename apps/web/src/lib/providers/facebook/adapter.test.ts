import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { facebookAdapter } from "@/lib/providers/facebook/adapter";
import { facebookToken } from "@/lib/providers/facebook/key";
import { creatorFromOembed, toContent } from "@/lib/providers/facebook/normalize";
import type { FacebookOembedVideo } from "@/lib/providers/facebook/client";
import { isPersonalProfileUrl, parseFacebookVideoUrl } from "@/lib/providers/facebook/url";

const oembedFixture: FacebookOembedVideo = JSON.parse(
  readFileSync(new URL("./__fixtures__/oembed-video.json", import.meta.url), "utf-8"),
);

describe("parseFacebookVideoUrl", () => {
  it("accepts /watch URLs and keeps only the v id", () => {
    expect(parseFacebookVideoUrl("https://www.facebook.com/watch/?v=1234567890&fbsclid=abc")).toEqual({
      kind: "content",
      sourceId: "https://www.facebook.com/watch/?v=1234567890",
    });
  });

  it("normalizes mobile hosts on /watch URLs", () => {
    expect(parseFacebookVideoUrl("https://m.facebook.com/watch?v=1234567890")).toEqual({
      kind: "content",
      sourceId: "https://www.facebook.com/watch/?v=1234567890",
    });
  });

  it("accepts public Page video URLs", () => {
    expect(parseFacebookVideoUrl("https://www.facebook.com/somepage/videos/998877/?rdid=x")).toEqual({
      kind: "content",
      sourceId: "https://www.facebook.com/somepage/videos/998877",
    });
  });

  it("accepts Reel URLs with or without a page segment", () => {
    expect(parseFacebookVideoUrl("https://www.facebook.com/reel/1029384756")).toEqual({
      kind: "content",
      sourceId: "https://www.facebook.com/reel/1029384756",
    });
    expect(parseFacebookVideoUrl("https://www.facebook.com/somepage/reel/1029384756")).toEqual({
      kind: "content",
      sourceId: "https://www.facebook.com/reel/1029384756",
    });
  });

  it("marks fb.watch links as shortlinks for redirect resolution", () => {
    expect(parseFacebookVideoUrl("https://fb.watch/AbCdEf_/")).toEqual({
      kind: "shortlink",
      url: "https://fb.watch/AbCdEf_",
    });
  });

  it("rejects personal profile URLs", () => {
    expect(parseFacebookVideoUrl("https://www.facebook.com/profile.php?id=1000001")).toBeNull();
    expect(parseFacebookVideoUrl("https://www.facebook.com/people/Jane-Doe/1000001/")).toBeNull();
    expect(isPersonalProfileUrl("https://www.facebook.com/people/Jane-Doe/1000001/")).toBe(true);
  });

  it("rejects non-video and non-Facebook URLs", () => {
    expect(parseFacebookVideoUrl("https://www.facebook.com/somepage/posts/123")).toBeNull();
    expect(parseFacebookVideoUrl("https://www.facebook.com/")).toBeNull();
    expect(parseFacebookVideoUrl("https://youtube.com/watch?v=dQw4w9WgXcQ")).toBeNull();
    expect(parseFacebookVideoUrl("not a url")).toBeNull();
  });
});

describe("normalize", () => {
  it("maps the oEmbed fixture to NormalizedContent", () => {
    const canonical = "https://www.facebook.com/findscribedemo/videos/998877";
    const content = toContent(oembedFixture, canonical);
    expect(content.ref).toEqual({ provider: "facebook", sourceId: canonical });
    expect(content.title).toBe("How we ship a product in one week");
    expect(content.watchUrl).toBe(canonical);
    expect(content.viewCount).toBe(0);
    expect(content.creator.handle).toBe("@findscribedemopage");
    expect(content.creator.displayName).toBe("FindScribe Demo Page");
    expect(content.creator.avatarUrl).toBe("");
  });

  it("falls back to the author-based title and handle when oEmbed is sparse", () => {
    const sparse: FacebookOembedVideo = { author_name: "Demo Page" };
    const creator = creatorFromOembed(sparse, "https://www.facebook.com/reel/1");
    expect(creator.handle).toBe("@demopage");
    expect(toContent(sparse, "https://www.facebook.com/reel/1").title).toBe(
      "Demo Page · Facebook video",
    );
  });
});


describe("facebookToken", () => {
  const KEYS = ["FACEBOOK_ACCESS_TOKEN", "FACEBOOK_APP_ID", "FACEBOOK_CLIENT_TOKEN"] as const;
  const saved: Record<string, string | undefined> = {};
  for (const key of KEYS) saved[key] = process.env[key];

  afterEach(() => {
    for (const key of KEYS) {
      if (saved[key] === undefined) delete process.env[key];
      else process.env[key] = saved[key];
    }
  });

  it("prefers the Graph API Explorer token", () => {
    process.env.FACEBOOK_ACCESS_TOKEN = "EAAG-tester-page-token";
    process.env.FACEBOOK_APP_ID = "123";
    process.env.FACEBOOK_CLIENT_TOKEN = "abc";
    expect(facebookToken()).toBe("EAAG-tester-page-token");
  });

  it("falls back to the app token pair for oEmbed", () => {
    delete process.env.FACEBOOK_ACCESS_TOKEN;
    process.env.FACEBOOK_APP_ID = "123";
    process.env.FACEBOOK_CLIENT_TOKEN = "abc";
    expect(facebookToken()).toBe("123|abc");
  });

  it("throws NEEDS_CREDENTIALS when nothing is set", () => {
    for (const key of KEYS) delete process.env[key];
    let code = "";
    try {
      facebookToken();
    } catch (error) {
      code = (error as { code?: string }).code ?? "";
    }
    expect(code).toBe("NEEDS_CREDENTIALS");
  });
});

describe("facebookAdapter", () => {
  it("rejects personal profile URLs with INVALID", async () => {
    await expect(
      facebookAdapter.resolveSource("https://www.facebook.com/people/Jane-Doe/1000001/"),
    ).rejects.toMatchObject({ code: "INVALID", status: 400 });
  });

  it("rejects non-Facebook URLs with INVALID", async () => {
    await expect(
      facebookAdapter.resolveSource("https://youtube.com/watch?v=dQw4w9WgXcQ"),
    ).rejects.toMatchObject({ code: "INVALID", status: 400 });
  });

  it("resolves a watch URL without network access", async () => {
    await expect(
      facebookAdapter.resolveSource("https://www.facebook.com/watch/?v=1234567890"),
    ).resolves.toEqual({
      kind: "content",
      provider: "facebook",
      sourceId: "https://www.facebook.com/watch/?v=1234567890",
    });
  });

  it("throws NO_CAPTIONS so the paste/upload recovery path runs", async () => {
    await expect(facebookAdapter.getCaptions("https://www.facebook.com/reel/1")).rejects.toMatchObject(
      { code: "NO_CAPTIONS" },
    );
  });

  it("keeps search and creators unsupported until Meta grants PPCA", async () => {
    await expect(facebookAdapter.searchContent({ dateRange: "past_week" })).rejects.toMatchObject({
      code: "UNSUPPORTED",
      status: 501,
    });
    await expect(facebookAdapter.searchCreators({})).rejects.toMatchObject({
      code: "UNSUPPORTED",
      status: 501,
    });
  });
});
