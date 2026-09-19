// apps/web/src/lib/providers/instagram/resolve-source.ts
//
// Parses a public Instagram URL into a ResolvedSource. Pure parsing, no
// network call needed. Note: ResolvedSource only distinguishes
// kind: "content" | "creator" — the post/reel/tv path segment matters for
// *validating* the URL, but all three collapse to kind: "content" here.

import type { ResolvedSource } from "@findscribe/shared";
import { ProviderError } from "@/lib/providers/types";

const INSTAGRAM_PATH_PATTERN = /^\/(p|reel|tv)\/([A-Za-z0-9_-]+)\/?/i;

export async function resolveSource(url: string): Promise<ResolvedSource> {
  let parsed: URL;

  try {
    parsed = new URL(url);
  } catch {
    throw new ProviderError(`Not a valid URL: ${url}`, "INVALID", 400);
  }

  const host = parsed.hostname.replace(/^www\./i, "").toLowerCase();
  if (host !== "instagram.com") {
    throw new ProviderError("Not an Instagram URL", "INVALID", 400);
  }

  const match = parsed.pathname.match(INSTAGRAM_PATH_PATTERN);
  if (!match) {
    throw new ProviderError(
      "Could not find a post/reel/tv shortcode in this Instagram URL",
      "INVALID",
      400,
    );
  }

  const shortcode = match[2];
  if (!shortcode) {
    throw new ProviderError(
      "Could not find a post/reel/tv shortcode in this Instagram URL",
      "INVALID",
      400,
    );
  }

  return {
    kind: "content",
    provider: "instagram",
    sourceId: shortcode,
  };
}
