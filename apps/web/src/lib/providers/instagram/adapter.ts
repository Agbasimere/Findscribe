// apps/web/src/lib/providers/instagram/adapter.ts
//
// Implements ProviderAdapter for Instagram. Every method must exist even
// if unimplemented — mirrors the `fail` pattern used in unsupported.ts.
// capabilities stays [] until a method is actually working end-to-end;
// that's what keeps the composer showing "Soon" until you flip it on.

import type {
  NormalizedContent,
  Platform,
  ProviderCapability,
} from "@findscribe/shared";
import {
  ProviderError,
  type ProviderAdapter,
  type CaptionResult,
} from "@/lib/providers/types";
import { resolveSource } from "./resolve-source";
import { normalizeContent, type GraphMediaResponse } from "./normalize";

const GRAPH_API_BASE = "https://graph.facebook.com/v19.0";

function getAccessToken(): string {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  if (!token) {
    throw new ProviderError(
      "INSTAGRAM_ACCESS_TOKEN is not set",
      "NEEDS_CREDENTIALS",
      401,
    );
  }
  return token;
}

// Same shape as the `fail` helper in unsupported.ts — assignable to any
// method on ProviderAdapter regardless of its declared params/return type.
const notImplemented = (): never => {
  throw new ProviderError(
    "Not implemented yet for Instagram",
    "UNSUPPORTED",
    501,
  );
};

export const instagramAdapter: ProviderAdapter = {
  id: "instagram" as Platform,

  // Add "resolveSource" / "getContent" here only once each is tested
  // working against a real token — that's what makes the UI live.
  capabilities: [] as ProviderCapability[],

  resolveSource,

  async getContent(sourceId: string): Promise<NormalizedContent> {
    const token = getAccessToken();
    const fields =
      "id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,like_count,comments_count,username";

    const res = await fetch(
      `${GRAPH_API_BASE}/${sourceId}?fields=${fields}&access_token=${token}`,
    );

    if (res.status === 404) {
      throw new ProviderError(
        `No media found for ${sourceId}`,
        "NOT_FOUND",
        404,
      );
    }
    if (res.status === 429) {
      throw new ProviderError(
        "Instagram Graph API rate limit hit",
        "QUOTA",
        429,
      );
    }
    if (!res.ok) {
      throw new ProviderError(
        `Instagram API error: ${res.status} ${res.statusText}`,
        "UPSTREAM",
        502,
      );
    }

    const raw = (await res.json()) as GraphMediaResponse;
    return normalizeContent(raw, sourceId);
  },

  async getCaptions(_sourceId: string): Promise<CaptionResult> {
    // Graph API does not expose spoken/auto captions for IG media, so this
    // always routes into the existing paste/upload recovery UI.
    throw new ProviderError(
      "Instagram does not expose caption tracks via the Graph API",
      "NO_CAPTIONS",
      404,
    );
  },

  searchContent: notImplemented,
  searchCreators: notImplemented,
  resolveCreatorId: notImplemented,
  listCreatorContent: notImplemented,
};
