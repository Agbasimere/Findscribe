import type { NormalizedContent, NormalizedCreator } from "@findscribe/shared";
import type { TiktokOembedVideo } from "@/lib/providers/tiktok/client";

/**
 * TikTok oEmbed returns limited metadata: no counts, no publish date, no
 * duration (those need Research API approval). Normalized values therefore
 * fall back to zeros/empty — documented in the provider README and accepted
 * for P0.
 */

function handleFromAuthor(authorName?: string, authorUrl?: string): string {
  if (authorUrl) {
    const match = authorUrl.match(/@([a-zA-Z0-9_.]{1,24})/);
    if (match) return `@${match[1]}`;
  }
  if (!authorName?.trim()) return "@tiktok-user";
  const slug = authorName
    .trim()
    .replace(/^@/, "")
    .toLowerCase()
    .replace(/[^a-z0-9_.]/g, "")
    .slice(0, 24);
  return slug ? `@${slug}` : "@tiktok-user";
}

export function creatorFromOembed(
  oembed: TiktokOembedVideo,
  sourceUrl: string,
): NormalizedCreator {
  const handle = handleFromAuthor(oembed.author_name, oembed.author_url);
  return {
    ref: { provider: "tiktok", sourceId: handle },
    handle,
    displayName: oembed.author_name?.trim() || handle,
    avatarUrl: "",
    subscriberCount: null,
    videoCount: null,
    viewCount: null,
    verified: false,
    description: "",
    url: oembed.author_url?.trim() || sourceUrl,
  };
}

export function toContent(
  oembed: TiktokOembedVideo,
  canonicalUrl: string,
): NormalizedContent {
  const author = oembed.author_name?.trim();
  const title =
    oembed.title?.trim() ||
    (author ? `${author} · TikTok video` : "TikTok video");
  return {
    ref: { provider: "tiktok", sourceId: canonicalUrl },
    title,
    description: "",
    publishedAt: new Date().toISOString(),
    durationSeconds: 0,
    viewCount: 0,
    likeCount: 0,
    commentCount: 0,
    thumbnailUrl: oembed.thumbnail_url ?? "",
    watchUrl: canonicalUrl,
    creator: creatorFromOembed(oembed, canonicalUrl),
  };
}
