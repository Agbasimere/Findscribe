import type { Platform, ResolvedSource } from "./types";

const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "youtu.be",
  "www.youtu.be",
]);

function hostOf(url: URL) {
  return url.hostname.toLowerCase();
}

function firstPathSegment(pathname: string) {
  return pathname.split("/").filter(Boolean)[0] ?? "";
}

export function isYoutubeHost(hostname: string) {
  return YOUTUBE_HOSTS.has(hostname.toLowerCase());
}

export function parseYoutubeUrl(raw: string): ResolvedSource | null {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return null;
  }
  if (!isYoutubeHost(hostOf(url))) return null;

  const host = hostOf(url);
  const parts = url.pathname.split("/").filter(Boolean);

  if (host === "youtu.be" || host === "www.youtu.be") {
    const id = parts[0]?.replace(/[^a-zA-Z0-9_-]/g, "");
    return id ? { kind: "content", provider: "youtube", sourceId: id } : null;
  }

  const videoId = url.searchParams.get("v")?.trim();
  if (videoId) {
    return { kind: "content", provider: "youtube", sourceId: videoId };
  }

  const prefix = firstPathSegment(url.pathname);
  if (prefix === "shorts" || prefix === "embed" || prefix === "live" || prefix === "v") {
    const id = parts[1];
    return id ? { kind: "content", provider: "youtube", sourceId: id } : null;
  }

  if (prefix === "channel" && parts[1]) {
    return { kind: "creator", provider: "youtube", sourceId: parts[1] };
  }

  if (prefix.startsWith("@") && prefix.length > 1) {
    return { kind: "creator", provider: "youtube", sourceId: prefix };
  }

  if ((prefix === "c" || prefix === "user") && parts[1]) {
    return { kind: "creator", provider: "youtube", sourceId: `${prefix}/${parts[1]}` };
  }

  return null;
}

export function parseSupportedSourceUrl(raw: string): ResolvedSource | null {
  return parseYoutubeUrl(raw);
}

export function youtubeWatchUrl(videoId: string) {
  return `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`;
}

export function youtubeEmbedUrl(videoId: string) {
  const id = encodeURIComponent(videoId);
  return `https://www.youtube-nocookie.com/embed/${id}?autoplay=0&mute=1&rel=0`;
}

export function youtubeChannelUrl(sourceId: string) {
  if (sourceId.startsWith("UC")) return `https://www.youtube.com/channel/${sourceId}`;
  if (sourceId.startsWith("@")) return `https://www.youtube.com/${sourceId}`;
  return `https://www.youtube.com/${sourceId}`;
}

export function providerFromResolved(source: ResolvedSource): Platform {
  return source.provider;
}
