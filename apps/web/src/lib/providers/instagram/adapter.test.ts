// apps/web/src/lib/providers/instagram/adapter.test.ts
//
// Fixture-only tests — no live network calls, so these pass without
// INSTAGRAM_ACCESS_TOKEN set.

import { describe, it, expect } from "vitest";
import { resolveSource } from "./resolve-source";
import { normalizeContent } from "./normalize";
import { ProviderError } from "@/lib/providers/types";
import sampleMedia from "./fixtures/sample-media.json";

describe("instagram resolveSource", () => {
  it("parses a /reel/ URL", async () => {
    const result = await resolveSource(
      "https://www.instagram.com/reel/Cabc123XYZ/",
    );
    expect(result).toEqual({
      kind: "content",
      provider: "instagram",
      sourceId: "Cabc123XYZ",
    });
  });

  it("parses a /p/ URL", async () => {
    const result = await resolveSource("https://instagram.com/p/Cxyz999/");
    expect(result).toEqual({
      kind: "content",
      provider: "instagram",
      sourceId: "Cxyz999",
    });
  });

  it("parses a /tv/ URL", async () => {
    const result = await resolveSource("https://www.instagram.com/tv/Cxyz999/");
    expect(result.sourceId).toBe("Cxyz999");
  });

  it("throws INVALID for a non-Instagram URL", async () => {
    await expect(
      resolveSource("https://tiktok.com/@user/video/123"),
    ).rejects.toThrow(ProviderError);
  });

  it("throws INVALID for a garbage string", async () => {
    await expect(resolveSource("not a url")).rejects.toThrow(ProviderError);
  });
});

describe("instagram normalizeContent", () => {
  it("maps a Graph API media response to NormalizedContent", () => {
    const normalized = normalizeContent(sampleMedia as any, "Cabc123XYZ");
    expect(normalized.ref).toEqual({
      provider: "instagram",
      sourceId: "Cabc123XYZ",
    });
    expect(normalized.watchUrl).toBe(sampleMedia.permalink);
    expect(normalized.likeCount).toBe(sampleMedia.like_count);
    expect(normalized.creator.handle).toBe("sample_creator");
  });
});
