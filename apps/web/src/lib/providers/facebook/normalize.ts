import type { NormalizedContent, NormalizedCreator } from "@findscribe/shared";
import type { FacebookOembedVideo } from "@/lib/providers/facebook/client";

/**
 * Graph oEmbed returns limited metadata for third-party content: no counts,
 * no thumbnail, no publish date (those need Page Public Content Access).
 * Normalized values therefore fall back to zeros/empty — documented in the
 * provider README and accepted for P0.
 */

function handleFromAuthor(authorName?: string): string {
  if (!authorName?.trim()) return "@facebook-page";
  const slug = authorName
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "")
    .slice(0, 24);
  return `@${slug}`;
}

export function creatorFromOembed(
  oembed: FacebookOembedVideo,
  sourceUrl: string,
): NormalizedCreator {
  const handle = handleFromAuthor(oembed.author_name);
  return {
    ref: { provider: "facebook", sourceId: handle },
    handle,
    displayName: oembed.author_name?.trim() || "Facebook page",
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
  oembed: FacebookOembedVideo,
  canonicalUrl: string,
): NormalizedContent {
  const author = oembed.author_name?.trim();
  const title =
    oembed.title?.trim() ||
    (author ? `${author} · Facebook video` : "Facebook video");
  return {
    ref: { provider: "facebook", sourceId: canonicalUrl },
    title,
    description: "",
    // PLACEHOLDER, not a real publish date: Graph oEmbed does not return one for
    // third-party content, and getting it needs Page Public Content Access
    // (blocked, see README.md). Do not surface this as the actual publish time in the UI.
    publishedAt: new Date().toISOString(),
    durationSeconds: 0,
    viewCount: 0,
    likeCount: 0,
    commentCount: 0,
    thumbnailUrl: "",
    watchUrl: canonicalUrl,
    creator: creatorFromOembed(oembed, canonicalUrl),
  };
}
