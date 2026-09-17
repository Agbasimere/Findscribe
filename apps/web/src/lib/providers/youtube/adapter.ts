import {
  isLatinSearchQuery,
  parseYoutubeUrl,
  pickYoutubeSearchResults,
  publishedAfterIso,
  PROVIDER_CAPABILITIES,
} from "@findscribe/shared";
import { ProviderError, type ProviderAdapter, type SearchContentQuery } from "@/lib/providers/types";
import { youtubeGet } from "@/lib/providers/youtube/client";
import { fetchYoutubeCaptions } from "@/lib/providers/youtube/captions";
import {
  innertubeGetContent,
  innertubeResolveHandle,
  innertubeSearchContent,
  innertubeSearchCreators,
  shouldFallbackFromDataApi,
} from "@/lib/providers/youtube/innertube";
import {
  toContent,
  toCreator,
  type YtChannelItem,
  type YtSearchItem,
  type YtVideoItem,
} from "@/lib/providers/youtube/normalize";

type ListResponse<T> = { items?: T[] };

export type YoutubeResultSource = "youtube_data_api" | "youtube_player";

let lastSource: YoutubeResultSource = "youtube_data_api";

export function lastYoutubeSource() {
  return lastSource;
}

async function withDataApiFallback<T>(work: () => Promise<T>, fallback: () => Promise<T>): Promise<T> {
  try {
    const result = await work();
    lastSource = "youtube_data_api";
    return result;
  } catch (error) {
    if (!shouldFallbackFromDataApi(error)) throw error;
    const result = await fallback();
    lastSource = "youtube_player";
    return result;
  }
}

async function channelsByIds(ids: string[]): Promise<Map<string, ReturnType<typeof toCreator>>> {
  const unique = [...new Set(ids.filter(Boolean))];
  const map = new Map<string, ReturnType<typeof toCreator>>();
  if (unique.length === 0) return map;
  const data = await youtubeGet<ListResponse<YtChannelItem>>("channels", {
    part: "snippet,statistics",
    id: unique.slice(0, 50).join(","),
    maxResults: "50",
  });
  for (const item of data.items ?? []) {
    if (!item.id) continue;
    map.set(item.id, toCreator(item));
  }
  return map;
}

async function videosByIds(ids: string[]) {
  const unique = [...new Set(ids.filter(Boolean))];
  if (unique.length === 0) return [] as YtVideoItem[];
  const data = await youtubeGet<ListResponse<YtVideoItem>>("videos", {
    part: "snippet,statistics,contentDetails",
    id: unique.slice(0, 50).join(","),
    maxResults: "50",
  });
  return data.items ?? [];
}

async function hydrateVideos(ids: string[], query: SearchContentQuery) {
  const videos = await videosByIds(ids);
  const creators = await channelsByIds(
    videos.map((video) => video.snippet?.channelId ?? "").filter(Boolean),
  );
  const fallbackCreator = (channelId: string, title: string) =>
    toCreator({
      id: channelId,
      snippet: { title, customUrl: title },
    });

  return videos
    .map((video) => {
      const channelId = video.snippet?.channelId ?? "";
      const creator =
        creators.get(channelId) ??
        fallbackCreator(channelId, video.snippet?.channelTitle ?? "creator");
      return toContent(video, creator);
    })
    .filter((item) => (query.minViews ? item.viewCount >= query.minViews : true))
    .filter((item) => (query.minLikes ? item.likeCount >= query.minLikes : true))
    .filter((item) =>
      query.maxLikes && item.likeCount > 0 ? item.likeCount <= query.maxLikes : true,
    );
}

export const youtubeAdapter: ProviderAdapter = {
  id: "youtube",
  capabilities: PROVIDER_CAPABILITIES.youtube,

  async searchContent(query) {
    return withDataApiFallback(
      async () => {
        const q = query.keywords?.trim() || "viral";
        const limit = query.maxResults ?? 12;
        const latinQuery = isLatinSearchQuery(q);
        const data = await youtubeGet<ListResponse<YtSearchItem>>("search", {
          part: "snippet",
          type: "video",
          q,
          order: query.channelId ? "date" : "relevance",
          publishedAfter: publishedAfterIso(query.dateRange),
          maxResults: String(Math.min(Math.max(limit * 2, 18), 25)),
          channelId: query.channelId,
          safeSearch: "moderate",
          relevanceLanguage: latinQuery ? "en" : undefined,
          videoEmbeddable: "true",
          videoDuration:
            query.duration && query.duration !== "any" ? query.duration : undefined,
        });
        const ids = (data.items ?? [])
          .map((item) => item.id?.videoId)
          .filter((id): id is string => Boolean(id));
        const hydrated = await hydrateVideos(ids, query);
        if (query.channelId) return hydrated.slice(0, limit);
        return pickYoutubeSearchResults(hydrated, {
          keywords: q,
          limit,
          preferEnglish: latinQuery,
        });
      },
      () => innertubeSearchContent(query),
    );
  },

  async searchCreators(query) {
    return withDataApiFallback(
      async () => {
        const q = query.keywords?.trim() || "creator";
        const data = await youtubeGet<ListResponse<YtSearchItem>>("search", {
          part: "snippet",
          type: "channel",
          q,
          order: "relevance",
          maxResults: String(Math.min(query.maxResults ?? 12, 25)),
        });
        const ids = (data.items ?? [])
          .map((item) => item.id?.channelId ?? item.snippet?.channelId)
          .filter((id): id is string => Boolean(id));
        const creators = await channelsByIds(ids);
        return [...creators.values()].filter((creator) =>
          query.minSubscribers && creator.subscriberCount !== null
            ? creator.subscriberCount >= query.minSubscribers
            : true,
        );
      },
      () => innertubeSearchCreators(query),
    );
  },

  async resolveSource(url) {
    const parsed = parseYoutubeUrl(url);
    if (!parsed) {
      throw new ProviderError(
        "Paste a YouTube video, Shorts, channel, or @handle URL.",
        "INVALID",
        400,
      );
    }
    if (parsed.kind === "creator") {
      const id = await this.resolveCreatorId(parsed.sourceId);
      return { kind: "creator", provider: "youtube", sourceId: id };
    }
    return parsed;
  },

  async resolveCreatorId(sourceId) {
    if (sourceId.startsWith("UC") && sourceId.length >= 20) return sourceId;
    const handle = sourceId.startsWith("@") ? sourceId.slice(1) : sourceId;
    return withDataApiFallback(async () => {
      if (!sourceId.includes("/")) {
        const byHandle = await youtubeGet<ListResponse<YtChannelItem>>("channels", {
          part: "snippet",
          forHandle: handle.replace(/^@/, ""),
        });
        const id = byHandle.items?.[0]?.id;
        if (id) return id;
      }
      const search = await youtubeGet<ListResponse<YtSearchItem>>("search", {
        part: "snippet",
        type: "channel",
        q: handle.replace(/^c\//, "").replace(/^user\//, ""),
        maxResults: "1",
      });
      const id = search.items?.[0]?.id?.channelId ?? search.items?.[0]?.snippet?.channelId;
      if (!id) {
        throw new ProviderError("Could not resolve that YouTube channel.", "NOT_FOUND", 404);
      }
      return id;
    }, () => innertubeResolveHandle(handle));
  },

  async getContent(sourceId) {
    return withDataApiFallback(async () => {
      const [video] = await hydrateVideos([sourceId], {
        dateRange: "past_year",
      });
      if (!video) {
        throw new ProviderError("YouTube video not found.", "NOT_FOUND", 404);
      }
      return video;
    }, () => innertubeGetContent(sourceId));
  },

  async listCreatorContent(sourceId, query: SearchContentQuery) {
    const channelId = await this.resolveCreatorId(sourceId);
    return this.searchContent({ ...query, channelId });
  },

  async getCaptions(sourceId) {
    return fetchYoutubeCaptions(sourceId);
  },
};
