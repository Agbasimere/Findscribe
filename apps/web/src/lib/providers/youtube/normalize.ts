import {
  parseIsoDurationSeconds,
  youtubeChannelUrl,
  youtubeWatchUrl,
  type NormalizedContent,
  type NormalizedCreator,
} from "@findscribe/shared";

export type YtThumbnail = { url?: string };
export type YtThumbnails = {
  maxres?: YtThumbnail;
  standard?: YtThumbnail;
  high?: YtThumbnail;
  medium?: YtThumbnail;
  default?: YtThumbnail;
};

export type YtSearchItem = {
  id?: { videoId?: string; channelId?: string; kind?: string };
  snippet?: {
    title?: string;
    description?: string;
    channelId?: string;
    channelTitle?: string;
    publishedAt?: string;
    thumbnails?: YtThumbnails;
  };
};

export type YtVideoItem = {
  id?: string;
  snippet?: {
    title?: string;
    description?: string;
    channelId?: string;
    channelTitle?: string;
    publishedAt?: string;
    thumbnails?: YtThumbnails;
    defaultLanguage?: string;
    defaultAudioLanguage?: string;
  };
  statistics?: {
    viewCount?: string;
    likeCount?: string;
    commentCount?: string;
  };
  contentDetails?: { duration?: string };
};

export type YtChannelItem = {
  id?: string;
  snippet?: {
    title?: string;
    description?: string;
    customUrl?: string;
    thumbnails?: YtThumbnails;
  };
  statistics?: {
    subscriberCount?: string;
    videoCount?: string;
    viewCount?: string;
    hiddenSubscriberCount?: boolean;
  };
  status?: { longUploadsStatus?: string };
};

export function pickThumbnail(thumbs?: YtThumbnails, fallback = ""): string {
  return (
    thumbs?.maxres?.url ||
    thumbs?.standard?.url ||
    thumbs?.high?.url ||
    thumbs?.medium?.url ||
    thumbs?.default?.url ||
    fallback
  );
}

export function asInt(value: string | undefined): number {
  const n = Number.parseInt(value ?? "0", 10);
  return Number.isFinite(n) ? n : 0;
}

export function handleFromChannel(item: YtChannelItem): string {
  const custom = item.snippet?.customUrl;
  if (custom) return custom.startsWith("@") ? custom : `@${custom.replace(/^@/, "")}`;
  const title = item.snippet?.title ?? "channel";
  return `@${title.replace(/\s+/g, "").slice(0, 24)}`;
}

export function toCreator(item: YtChannelItem): NormalizedCreator {
  const id = item.id ?? "";
  const handle = handleFromChannel(item);
  return {
    ref: { provider: "youtube", sourceId: id },
    handle,
    displayName: item.snippet?.title ?? handle,
    avatarUrl: pickThumbnail(item.snippet?.thumbnails),
    subscriberCount: item.statistics?.hiddenSubscriberCount ? null : asInt(item.statistics?.subscriberCount),
    videoCount: asInt(item.statistics?.videoCount),
    viewCount: asInt(item.statistics?.viewCount),
    verified: false,
    description: item.snippet?.description ?? "",
    url: youtubeChannelUrl(handle.startsWith("@") ? handle : id),
  };
}

export function toContent(video: YtVideoItem, creator: NormalizedCreator): NormalizedContent {
  const id = video.id ?? "";
  return {
    ref: { provider: "youtube", sourceId: id },
    title: video.snippet?.title ?? "Untitled video",
    description: video.snippet?.description ?? "",
    publishedAt: video.snippet?.publishedAt ?? new Date().toISOString(),
    durationSeconds: parseIsoDurationSeconds(video.contentDetails?.duration),
    viewCount: asInt(video.statistics?.viewCount),
    likeCount: asInt(video.statistics?.likeCount),
    commentCount: asInt(video.statistics?.commentCount),
    thumbnailUrl: pickThumbnail(video.snippet?.thumbnails, `https://i.ytimg.com/vi/${id}/hqdefault.jpg`),
    watchUrl: youtubeWatchUrl(id),
    creator,
    language: video.snippet?.defaultAudioLanguage || video.snippet?.defaultLanguage,
  };
}
