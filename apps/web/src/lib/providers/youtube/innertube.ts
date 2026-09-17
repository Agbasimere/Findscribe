import {
  isLatinSearchQuery,
  parseCountInput,
  parseEngagementLabel,
  pickYoutubeSearchResults,
  publishedAfterIso,
  youtubeChannelUrl,
  youtubeWatchUrl,
  type DateRangePreset,
  type NormalizedContent,
  type NormalizedCreator,
} from "@findscribe/shared";
import { ProviderError, type SearchContentQuery, type SearchCreatorsQuery } from "@/lib/providers/types";

const INNERTUBE = "https://www.youtube.com/youtubei/v1";
const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36";

type InnertubeClient = {
  clientName: string;
  clientVersion: string;
  userAgent: string;
  clientId?: string;
  extra?: Record<string, unknown>;
};

const WEB_CLIENT: InnertubeClient = {
  clientName: "WEB",
  clientVersion: "2.20240827.01.00",
  userAgent: BROWSER_UA,
};

const ANDROID_CLIENT: InnertubeClient = {
  clientName: "ANDROID",
  clientVersion: "20.10.38",
  userAgent: "com.google.android.youtube/20.10.38 (Linux; U; Android 14) gzip",
  clientId: "3",
  extra: { androidSdkVersion: 30 },
};

const IOS_CLIENT: InnertubeClient = {
  clientName: "IOS",
  clientVersion: "20.10.38",
  userAgent: "com.google.ios.youtube/20.10.38 (iPhone16,2; U; CPU iOS 17_5_1 like Mac OS X;)",
  clientId: "5",
  extra: {
    deviceMake: "Apple",
    deviceModel: "iPhone16,2",
    osName: "iOS",
    osVersion: "17.5.1.21F90",
  },
};

const PLAYER_CLIENTS: InnertubeClient[] = [
  ANDROID_CLIENT,
  IOS_CLIENT,
  {
    clientName: "WEB_EMBEDDED_PLAYER",
    clientVersion: "1.20240827.01.00",
    userAgent: BROWSER_UA,
  },
  WEB_CLIENT,
];

let cachedInnertubeApiKey: string | undefined;

export type InnertubeCaptionTrack = {
  baseUrl: string;
  languageCode: string;
  kind?: string;
  name?: { simpleText?: string };
};

function collect(node: unknown, key: string, out: unknown[] = []): unknown[] {
  if (!node || typeof node !== "object") return out;
  if (Array.isArray(node)) {
    for (const item of node) collect(item, key, out);
    return out;
  }
  const record = node as Record<string, unknown>;
  if (record[key]) out.push(record[key]);
  for (const value of Object.values(record)) collect(value, key, out);
  return out;
}

function textOf(value: unknown): string {
  if (!value) return "";
  if (typeof value === "string") return value;
  const record = value as { simpleText?: string; runs?: Array<{ text?: string }> };
  if (record.simpleText) return record.simpleText;
  if (record.runs?.length) return record.runs.map((run) => run.text ?? "").join("");
  return "";
}

function parseViews(raw: string): number {
  const cleaned = raw.replace(/views?/i, "").replace(/subscribers?/i, "").trim();
  return parseCountInput(cleaned) ?? 0;
}

function parseClock(raw: string): number {
  const parts = raw.split(":").map((part) => Number.parseInt(part, 10));
  if (parts.some((part) => !Number.isFinite(part))) return 0;
  if (parts.length === 3) return (parts[0] ?? 0) * 3600 + (parts[1] ?? 0) * 60 + (parts[2] ?? 0);
  if (parts.length === 2) return (parts[0] ?? 0) * 60 + (parts[1] ?? 0);
  return 0;
}

async function innertubePost(
  path: string,
  body: Record<string, unknown>,
  client: InnertubeClient = WEB_CLIENT,
  apiKey?: string,
) {
  const query = new URLSearchParams({ prettyPrint: "false" });
  if (apiKey) query.set("key", apiKey);
  const response = await fetch(`${INNERTUBE}/${path}?${query.toString()}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "User-Agent": client.userAgent,
      "Accept-Language": "en-US,en;q=0.9",
      Origin: "https://www.youtube.com",
      Referer: "https://www.youtube.com/",
      ...(client.clientId
        ? {
            "X-YouTube-Client-Name": client.clientId,
            "X-YouTube-Client-Version": client.clientVersion,
          }
        : {}),
    },
    body: JSON.stringify({
      context: {
        client: {
          clientName: client.clientName,
          clientVersion: client.clientVersion,
          hl: "en",
          gl: "US",
          ...(client.extra ?? {}),
        },
      },
      contentCheckOk: true,
      racyCheckOk: true,
      ...body,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(12_000),
  });
  if (!response.ok) {
    throw new ProviderError(
      `YouTube player search failed (${response.status}).`,
      "UPSTREAM",
      502,
    );
  }
  return response.json() as Promise<unknown>;
}

function extractEngagement(node: unknown): { likeCount: number; commentCount: number } {
  let likeCount = 0;
  let commentCount = 0;

  function consider(label: string, value?: number) {
    const lower = label.toLowerCase();
    if (lower.includes("dislike")) return;
    const parsed = value && value > 0 ? value : parseEngagementLabel(label) ?? 0;
    if (parsed <= 0) return;
    if (lower.includes("comment")) commentCount = Math.max(commentCount, parsed);
    else if (lower.includes("like") || lower.includes("other people")) {
      likeCount = Math.max(likeCount, parsed);
    }
  }

  function walk(value: unknown) {
    if (!value || typeof value !== "object") return;
    if (Array.isArray(value)) {
      for (const item of value) walk(item);
      return;
    }
    const record = value as Record<string, unknown>;
    if (typeof record.likeCount === "number") likeCount = Math.max(likeCount, record.likeCount);
    if (typeof record.likeCount === "string") {
      likeCount = Math.max(likeCount, parseCountInput(record.likeCount) ?? 0);
    }
    if (typeof record.commentCount === "number") {
      commentCount = Math.max(commentCount, record.commentCount);
    }
    if (typeof record.commentCount === "string") {
      commentCount = Math.max(commentCount, parseCountInput(record.commentCount) ?? 0);
    }

    const factoidLabel = textOf(record.label);
    const factoidValue = textOf(record.value);
    if (factoidLabel && factoidValue) {
      const parsed = parseCountInput(factoidValue.replace(/\s+/g, "")) ?? 0;
      consider(factoidLabel, parsed);
    }

    if (typeof record.label === "string") consider(record.label);
    const accessibility = record.accessibilityData as { label?: string } | undefined;
    if (accessibility?.label) consider(accessibility.label);
    const nestedLabel = (record.accessibility as { accessibilityData?: { label?: string } } | undefined)
      ?.accessibilityData?.label;
    if (nestedLabel) consider(nestedLabel);

    for (const child of Object.values(record)) walk(child);
  }

  walk(node);
  return { likeCount, commentCount };
}

export async function innertubeEngagement(videoId: string): Promise<{ likeCount: number; commentCount: number }> {
  const clients = [PLAYER_CLIENTS[0] ?? WEB_CLIENT, WEB_CLIENT];
  for (const client of clients) {
    try {
      const data = await innertubePost("next", { videoId }, client);
      const engagement = extractEngagement(data);
      if (engagement.likeCount > 0 || engagement.commentCount > 0) return engagement;
    } catch {
      continue;
    }
  }
  return { likeCount: 0, commentCount: 0 };
}

async function enrichContent(items: NormalizedContent[]): Promise<NormalizedContent[]> {
  return Promise.all(
    items.map(async (item) => {
      try {
        const engagement = await innertubeEngagement(item.ref.sourceId);
        return {
          ...item,
          likeCount: engagement.likeCount || item.likeCount,
          commentCount: engagement.commentCount || item.commentCount,
        };
      } catch {
        return item;
      }
    }),
  );
}

function captionTracksOf(data: unknown): InnertubeCaptionTrack[] {
  const nested = collect(data, "captionTracks").flat() as InnertubeCaptionTrack[];
  const seen = new Set<string>();
  const tracks: InnertubeCaptionTrack[] = [];
  for (const track of nested) {
    if (!track?.baseUrl || seen.has(track.baseUrl)) continue;
    seen.add(track.baseUrl);
    tracks.push(track);
  }
  return tracks;
}

function extractJson(source: string, start: number): unknown | null {
  const open = source[start];
  if (open !== "{" && open !== "[") return null;
  const close = open === "{" ? "}" : "]";
  let depth = 0;
  let inString = false;
  let escape = false;
  for (let i = start; i < Math.min(source.length, start + 2_000_000); i += 1) {
    const char = source[i];
    if (inString) {
      if (escape) escape = false;
      else if (char === "\\") escape = true;
      else if (char === '"') inString = false;
      continue;
    }
    if (char === '"') {
      inString = true;
      continue;
    }
    if (char === open) depth += 1;
    else if (char === close) {
      depth -= 1;
      if (depth === 0) {
        try {
          return JSON.parse(source.slice(start, i + 1)) as unknown;
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}

function cookieHeader(response: Response) {
  const cookies = response.headers.getSetCookie?.() ?? [];
  return cookies
    .map((cookie) => cookie.split(";")[0]?.trim())
    .filter(Boolean)
    .join("; ");
}

export type WatchPageCaptions = {
  tracks: InnertubeCaptionTrack[];
  cookie: string;
  apiKey?: string;
};

export async function innertubeWatchPageCaptions(videoId: string): Promise<WatchPageCaptions> {
  const response = await fetch(`https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`, {
    headers: {
      "User-Agent": BROWSER_UA,
      "Accept-Language": "en-US,en;q=0.9",
    },
    cache: "no-store",
  });
  const html = await response.text();
  const cookie = cookieHeader(response);
  const apiKey = html.match(/"INNERTUBE_API_KEY":"([^"]+)"/)?.[1];
  if (apiKey) cachedInnertubeApiKey = apiKey;
  const marker = html.indexOf('"captionTracks":');
  if (marker >= 0) {
    const start = html.indexOf("[", marker);
    const parsed = start >= 0 ? extractJson(html, start) : null;
    const tracks = captionTracksOf({ captionTracks: parsed });
    if (tracks.length > 0) return { tracks, cookie, apiKey };
  }
  const playerAt = html.indexOf("ytInitialPlayerResponse");
  if (playerAt >= 0) {
    const jsonStart = html.indexOf("{", html.indexOf("=", playerAt));
    const parsed = jsonStart >= 0 ? extractJson(html, jsonStart) : null;
    const tracks = captionTracksOf(parsed);
    if (tracks.length > 0) return { tracks, cookie, apiKey };
  }
  return { tracks: [], cookie, apiKey };
}

export async function innertubePlayerCaptionTracks(videoId: string): Promise<InnertubeCaptionTrack[]> {
  let apiKey = cachedInnertubeApiKey;
  if (!apiKey) {
    const fromWatch = await innertubeWatchPageCaptions(videoId).catch(() => null);
    apiKey = fromWatch?.apiKey;
  }
  for (const client of [ANDROID_CLIENT, IOS_CLIENT]) {
    try {
      const data = await innertubePost("player", { videoId }, client, apiKey);
      const tracks = captionTracksOf(data);
      if (tracks.length > 0) return tracks;
    } catch {
      continue;
    }
  }
  return [];
}

export async function innertubeCaptionTracks(videoId: string): Promise<InnertubeCaptionTrack[]> {
  const fromPlayer = await innertubePlayerCaptionTracks(videoId);
  if (fromPlayer.length > 0) return fromPlayer;
  const fromWatch = await innertubeWatchPageCaptions(videoId).catch(() => null);
  return fromWatch?.tracks ?? [];
}

export async function innertubeTranscriptCues(videoId: string): Promise<
  Array<{ startMs: number; durationMs: number; text: string }>
> {
  try {
    const next = await innertubePost("next", { videoId }, WEB_CLIENT);
    const endpoints = collect(next, "getTranscriptEndpoint") as Array<{ params?: string }>;
    const params = endpoints.find((item) => item?.params)?.params;
    if (!params) return [];
    const visitor = (next as { responseContext?: { visitorData?: string } }).responseContext
      ?.visitorData;
    const transcript = await innertubePost(
      "get_transcript",
      { params },
      visitor ? { ...WEB_CLIENT, extra: { ...(WEB_CLIENT.extra ?? {}), visitorData: visitor } } : WEB_CLIENT,
    );
    const segments = collect(transcript, "transcriptSegmentRenderer") as Array<{
      startMs?: string;
      endMs?: string;
      snippet?: unknown;
    }>;
    return segments
      .map((segment) => {
        const startMs = Number.parseInt(segment.startMs ?? "0", 10) || 0;
        const endMs = Number.parseInt(segment.endMs ?? "0", 10) || startMs;
        return { startMs, durationMs: Math.max(0, endMs - startMs), text: textOf(segment.snippet).trim() };
      })
      .filter((cue) => cue.text.length > 0);
  } catch {
    return [];
  }
}

type VideoRenderer = {
  videoId?: string;
  title?: unknown;
  lengthText?: unknown;
  viewCountText?: unknown;
  publishedTimeText?: unknown;
  ownerText?: unknown;
  thumbnail?: { thumbnails?: Array<{ url?: string }> };
  channelThumbnailSupportedRenderers?: {
    channelThumbnailWithLinkRenderer?: { thumbnail?: { thumbnails?: Array<{ url?: string }> } };
  };
};

type ChannelRenderer = {
  channelId?: string;
  title?: unknown;
  subscriberCountText?: unknown;
  videoCountText?: unknown;
  descriptionSnippet?: unknown;
  thumbnail?: { thumbnails?: Array<{ url?: string }> };
};

function creatorStub(input: {
  id: string;
  title: string;
  avatarUrl?: string;
  subscriberCount?: number | null;
  videoCount?: number | null;
  description?: string;
}): NormalizedCreator {
  const handle = input.title.startsWith("@")
    ? input.title
    : `@${input.title.replace(/\s+/g, "").slice(0, 24)}`;
  return {
    ref: { provider: "youtube", sourceId: input.id },
    handle,
    displayName: input.title,
    avatarUrl: input.avatarUrl ?? "",
    subscriberCount: input.subscriberCount ?? null,
    videoCount: input.videoCount ?? null,
    viewCount: null,
    verified: false,
    description: input.description ?? "",
    url: youtubeChannelUrl(input.id.startsWith("UC") ? input.id : handle),
  };
}

function videoFromRenderer(renderer: VideoRenderer): NormalizedContent | null {
  const id = renderer.videoId;
  if (!id) return null;
  const title = textOf(renderer.title) || "Untitled video";
  const owner = renderer.ownerText as
    | { runs?: Array<{ text?: string; navigationEndpoint?: { browseEndpoint?: { browseId?: string } } }> }
    | undefined;
  const ownerRun = owner?.runs?.[0];
  const channelId = ownerRun?.navigationEndpoint?.browseEndpoint?.browseId ?? "";
  const channelTitle = ownerRun?.text ?? "creator";
  const thumbs = renderer.thumbnail?.thumbnails ?? [];
  const avatar =
    renderer.channelThumbnailSupportedRenderers?.channelThumbnailWithLinkRenderer?.thumbnail
      ?.thumbnails?.[0]?.url ?? "";
  return {
    ref: { provider: "youtube", sourceId: id },
    title,
    description: "",
    publishedAt: new Date().toISOString(),
    durationSeconds: parseClock(textOf(renderer.lengthText)),
    viewCount: parseViews(textOf(renderer.viewCountText)),
    likeCount: 0,
    commentCount: 0,
    thumbnailUrl:
      thumbs[thumbs.length - 1]?.url || `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    watchUrl: youtubeWatchUrl(id),
    creator: creatorStub({
      id: channelId || channelTitle,
      title: channelTitle,
      avatarUrl: avatar,
    }),
  };
}

function afterToken(preset: DateRangePreset) {
  return publishedAfterIso(preset).slice(0, 10);
}

function applyLikeFloor(items: NormalizedContent[], minLikes?: number, maxLikes?: number) {
  return items.filter((item) => {
    if (minLikes && item.likeCount > 0 && item.likeCount < minLikes) return false;
    if (maxLikes && item.likeCount > 0 && item.likeCount > maxLikes) return false;
    return true;
  });
}

export async function innertubeSearchContent(query: SearchContentQuery): Promise<NormalizedContent[]> {
  const keywords = query.keywords?.trim() || "viral";
  const after = afterToken(query.dateRange);
  const channelBit = query.channelId ? ` channel:${query.channelId}` : "";
  const limit = query.maxResults ?? 12;
  const poolSize = Math.min(Math.max(limit * 2, 18), 25);
  const attempts: Array<Record<string, unknown>> = [
    { query: `${keywords}${channelBit} after:${after}` },
    { query: `${keywords}${channelBit}` },
    { query: `${keywords}${channelBit} after:${after}`, params: "CAMSAhAB" },
  ];

  const seen = new Set<string>();
  const results: NormalizedContent[] = [];
  for (const body of attempts) {
    const data = await innertubePost("search", body);
    const renderers = collect(data, "videoRenderer") as VideoRenderer[];
    for (const renderer of renderers) {
      const item = videoFromRenderer(renderer);
      if (!item || seen.has(item.ref.sourceId)) continue;
      seen.add(item.ref.sourceId);
      if (query.minViews && item.viewCount > 0 && item.viewCount < query.minViews) continue;
      results.push(item);
      if (results.length >= poolSize) break;
    }
    if (results.length >= poolSize) break;
  }
  if (results.length === 0) {
    throw new ProviderError(
      "YouTube player search returned no videos for that query. Try a broader keyword or date range.",
      "NOT_FOUND",
      404,
    );
  }
  const hydrated = applyLikeFloor(await enrichContent(results), query.minLikes, query.maxLikes);
  if (query.channelId) return hydrated.slice(0, limit);
  return pickYoutubeSearchResults(hydrated, {
    keywords,
    limit,
    preferEnglish: isLatinSearchQuery(keywords),
  });
}

export async function innertubeSearchCreators(query: SearchCreatorsQuery): Promise<NormalizedCreator[]> {
  const keywords = query.keywords?.trim() || "creator";
  const data = await innertubePost("search", { query: keywords });
  const renderers = collect(data, "channelRenderer") as ChannelRenderer[];
  const creators: NormalizedCreator[] = [];
  for (const renderer of renderers) {
    if (!renderer.channelId) continue;
    const creator = creatorStub({
      id: renderer.channelId,
      title: textOf(renderer.title) || renderer.channelId,
      avatarUrl: renderer.thumbnail?.thumbnails?.[0]?.url,
      subscriberCount: parseViews(textOf(renderer.subscriberCountText)) || null,
      videoCount: parseCountInput(textOf(renderer.videoCountText).replace(/videos?/i, "").trim()) ?? null,
      description: textOf(renderer.descriptionSnippet),
    });
    if (
      query.minSubscribers &&
      creator.subscriberCount !== null &&
      creator.subscriberCount < query.minSubscribers
    ) {
      continue;
    }
    creators.push(creator);
    if (creators.length >= (query.maxResults ?? 12)) break;
  }
  return creators;
}

export async function innertubeGetContent(videoId: string): Promise<NormalizedContent> {
  let details:
    | {
        videoId?: string;
        title?: string;
        lengthSeconds?: string;
        channelId?: string;
        author?: string;
        viewCount?: string;
        shortDescription?: string;
        thumbnail?: { thumbnails?: Array<{ url?: string }> };
      }
    | undefined;
  let publishDate: string | undefined;
  for (const client of PLAYER_CLIENTS) {
    try {
      const data = (await innertubePost("player", { videoId }, client)) as {
        videoDetails?: typeof details;
        microformat?: { playerMicroformatRenderer?: { publishDate?: string } };
      };
      if (data.videoDetails?.videoId) {
        details = data.videoDetails;
        publishDate = data.microformat?.playerMicroformatRenderer?.publishDate;
        break;
      }
    } catch {
      continue;
    }
  }
  if (!details?.videoId) {
    throw new ProviderError("YouTube video not found.", "NOT_FOUND", 404);
  }
  const thumbs = details.thumbnail?.thumbnails ?? [];
  const [item] = await enrichContent([
    {
      ref: { provider: "youtube", sourceId: details.videoId },
      title: details.title ?? "Untitled video",
      description: details.shortDescription ?? "",
      publishedAt: publishDate ?? new Date().toISOString(),
      durationSeconds: Number.parseInt(details.lengthSeconds ?? "0", 10) || 0,
      viewCount: Number.parseInt(details.viewCount ?? "0", 10) || 0,
      likeCount: 0,
      commentCount: 0,
      thumbnailUrl: thumbs[thumbs.length - 1]?.url || `https://i.ytimg.com/vi/${details.videoId}/hqdefault.jpg`,
      watchUrl: youtubeWatchUrl(details.videoId),
      creator: creatorStub({
        id: details.channelId ?? details.author ?? "creator",
        title: details.author ?? "creator",
      }),
    },
  ]);
  return item!;
}

export async function innertubeResolveHandle(handle: string): Promise<string> {
  const data = await innertubePost("search", { query: handle.startsWith("@") ? handle : `@${handle}` });
  const renderers = collect(data, "channelRenderer") as ChannelRenderer[];
  const id = renderers[0]?.channelId;
  if (!id) {
    throw new ProviderError("Could not resolve that YouTube channel.", "NOT_FOUND", 404);
  }
  return id;
}

export function shouldFallbackFromDataApi(error: unknown): boolean {
  if (!(error instanceof ProviderError)) return false;
  return (
    error.code === "NEEDS_CREDENTIALS" ||
    error.code === "UPSTREAM" ||
    error.code === "QUOTA" ||
    error.status === 403 ||
    error.status === 429 ||
    error.status === 503
  );
}
