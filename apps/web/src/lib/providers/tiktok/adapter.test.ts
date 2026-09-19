import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { tiktokAdapter } from "@/lib/providers/tiktok/adapter";
import type { TiktokOembedVideo } from "@/lib/providers/tiktok/client";
import { tiktokToken } from "@/lib/providers/tiktok/key";
import { creatorFromOembed, toContent } from "@/lib/providers/tiktok/normalize";
import { parseTiktokVideoUrl } from "@/lib/providers/tiktok/url";

const oembedFixture: TiktokOembedVideo = JSON.parse(
  readFileSync(new URL("./__fixtures__/oembed-video.json", import.meta.url), "utf-8"),
);

describe("parseTiktokVideoUrl", () => {
  it("accepts canonical @user/video URLs and strips tracking params", () => {
    expect(
      parseTiktokVideoUrl(
        "https://www.tiktok.com/@findscribedemo/video/7234567890123456789?is_from_webapp=1&sender_device=pc",
      ),
    ).toEqual({
      kind: "content",
      sourceId: "https://www.tiktok.com/@findscribedemo/video/7234567890123456789",
    });
  });

  it("normalizes mobile hosts to the canonical watch URL", () => {
    expect(
      parseTiktokVideoUrl("https://m.tiktok.com/@findscribedemo/video/7234567890123456789"),
    ).toEqual({
      kind: "content",
      sourceId: "https://www.tiktok.com/@findscribedemo/video/7234567890123456789",
    });
  });

  it("marks vm/vt short links for redirect resolution", () => {
    expect(parseTiktokVideoUrl("https://vm.tiktok.com/ZM123abc/")).toEqual({
      kind: "shortlink",
      url: "https://vm.tiktok.com/ZM123abc",
    });
    expect(parseTiktokVideoUrl("https://vt.tiktok.com/ZS456def")).toEqual({
      kind: "shortlink",
      url: "https://vt.tiktok.com/ZS456def",
    });
  });

  it("rejects profile, photo, embed, and non-TikTok URLs", () => {
    expect(parseTiktokVideoUrl("https://www.tiktok.com/@findscribedemo")).toBeNull();
    expect(
      parseTiktokVideoUrl("https://www.tiktok.com/@findscribedemo/photo/7234567890123456789"),
    ).toBeNull();
    expect(parseTiktokVideoUrl("https://www.tiktok.com/embed/v2/7234567890123456789")).toBeNull();
    expect(parseTiktokVideoUrl("https://youtube.com/watch?v=dQw4w9WgXcQ")).toBeNull();
    expect(parseTiktokVideoUrl("not a url")).toBeNull();
  });
});

describe("normalize", () => {
  it("maps the oEmbed fixture to NormalizedContent", () => {
    const canonical = "https://www.tiktok.com/@findscribedemo/video/7234567890123456789";
    const content = toContent(oembedFixture, canonical);
    expect(content.ref).toEqual({ provider: "tiktok", sourceId: canonical });
    expect(content.title).toBe("How we spot a viral hook in 30 seconds");
    expect(content.watchUrl).toBe(canonical);
    expect(content.thumbnailUrl).toBe("https://p16-sign.tiktokcdn.com/demo-thumbnail.jpeg");
    expect(content.viewCount).toBe(0);
    expect(content.creator.handle).toBe("@findscribedemo");
    expect(content.creator.displayName).toBe("FindScribe Demo Creator");
    expect(content.creator.avatarUrl).toBe("");
  });

  it("falls back to the author-based title and handle when oEmbed is sparse", () => {
    const sparse: TiktokOembedVideo = { author_name: "Demo Creator" };
    const creator = creatorFromOembed(
      sparse,
      "https://www.tiktok.com/@democreator/video/7234567890123456789",
    );
    expect(creator.handle).toBe("@democreator");
    expect(
      toContent(sparse, "https://www.tiktok.com/@democreator/video/7234567890123456789").title,
    ).toBe("Demo Creator · TikTok video");
  });
});

describe("tiktokToken", () => {
  const KEYS = ["TIKTOK_ACCESS_TOKEN", "TIKTOK_CLIENT_KEY", "TIKTOK_CLIENT_SECRET"] as const;
  const saved: Record<string, string | undefined> = {};
  for (const key of KEYS) saved[key] = process.env[key];

  afterEach(() => {
    for (const key of KEYS) {
      if (saved[key] === undefined) delete process.env[key];
      else process.env[key] = saved[key];
    }
  });

  it("returns the Research API bearer token when set", () => {
    process.env.TIKTOK_ACCESS_TOKEN = "research-bearer-token";
    expect(tiktokToken()).toBe("research-bearer-token");
  });

  it("throws NEEDS_CREDENTIALS when nothing is set", () => {
    for (const key of KEYS) delete process.env[key];
    let code = "";
    try {
      tiktokToken();
    } catch (error) {
      code = (error as { code?: string }).code ?? "";
    }
    expect(code).toBe("NEEDS_CREDENTIALS");
  });
});

describe("tiktokAdapter", () => {
  it("rejects profile URLs with INVALID", async () => {
    await expect(
      tiktokAdapter.resolveSource("https://www.tiktok.com/@findscribedemo"),
    ).rejects.toMatchObject({ code: "INVALID", status: 400 });
  });

  it("rejects non-TikTok URLs with INVALID", async () => {
    await expect(
      tiktokAdapter.resolveSource("https://youtube.com/watch?v=dQw4w9WgXcQ"),
    ).rejects.toMatchObject({ code: "INVALID", status: 400 });
  });

  it("resolves a canonical video URL without network access", async () => {
    await expect(
      tiktokAdapter.resolveSource(
        "https://www.tiktok.com/@findscribedemo/video/7234567890123456789",
      ),
    ).resolves.toEqual({
      kind: "content",
      provider: "tiktok",
      sourceId: "https://www.tiktok.com/@findscribedemo/video/7234567890123456789",
    });
  });

  it("throws NO_CAPTIONS so the paste/upload recovery path runs", async () => {
    await expect(
      tiktokAdapter.getCaptions("https://www.tiktok.com/@findscribedemo/video/7234567890123456789"),
    ).rejects.toMatchObject({ code: "NO_CAPTIONS" });
  });

  it("keeps search and creators unsupported until TikTok grants Research access", async () => {
    await expect(tiktokAdapter.searchContent({ dateRange: "past_week" })).rejects.toMatchObject({
      code: "UNSUPPORTED",
      status: 501,
    });
    await expect(tiktokAdapter.searchCreators({})).rejects.toMatchObject({
      code: "UNSUPPORTED",
      status: 501,
    });
  });
});
