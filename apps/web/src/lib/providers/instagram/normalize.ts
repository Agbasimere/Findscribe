// apps/web/src/lib/providers/instagram/normalize.ts
//
// Maps a raw Instagram Graph API media object into NormalizedContent.
//
// KNOWN GAP: a single GET /{media-id} call only returns a username for the
// creator, not their avatar, display name, verified status, or subscriber
// count. Those are defaulted below (null / "" / false) rather than faked.
// Populating them properly would need a follow-up call (e.g. Business
// Discovery on that username) — worth a comment on the IG-6 creators issue,
// not something to solve in this P0 pass.

import type { NormalizedContent } from "@findscribe/shared";

// Shape returned by GET /{media-id}?fields=id,caption,media_type,media_url,
// thumbnail_url,permalink,timestamp,like_count,comments_count,username
export interface GraphMediaResponse {
  id: string;
  caption?: string;
  media_type: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  media_url?: string;
  thumbnail_url?: string;
  permalink: string;
  timestamp?: string;
  like_count?: number;
  comments_count?: number;
  username?: string;
}

export function normalizeContent(
  raw: GraphMediaResponse,
  sourceId: string,
): NormalizedContent {
  const username = raw.username ?? "";

  return {
    ref: { provider: "instagram", sourceId },
    title: raw.caption ? raw.caption.slice(0, 120) : "",
    description: raw.caption ?? "",
    publishedAt: raw.timestamp ?? "",
    // Graph API's basic media fields don't include video duration.
    durationSeconds: 0,
    viewCount: 0,
    likeCount: raw.like_count ?? 0,
    commentCount: raw.comments_count ?? 0,
    thumbnailUrl: raw.thumbnail_url ?? raw.media_url ?? "",
    watchUrl: raw.permalink,
    creator: {
      ref: { provider: "instagram", sourceId: username },
      handle: username,
      displayName: username,
      avatarUrl: "",
      subscriberCount: null,
      videoCount: null,
      viewCount: null,
      verified: false,
      description: "",
      url: username ? `https://instagram.com/${username}` : "",
    },
  };
}
