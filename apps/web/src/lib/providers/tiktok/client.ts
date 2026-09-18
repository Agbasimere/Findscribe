import { ProviderError } from "@/lib/providers/types";
import { parseTiktokVideoUrl } from "@/lib/providers/tiktok/url";

const OEMBED_BASE = "https://www.tiktok.com/oembed";

export type TiktokOembedVideo = {
  author_name?: string;
  author_url?: string;
  html?: string;
  provider_name?: string;
  title?: string;
  thumbnail_url?: string;
  thumbnail_width?: number;
  thumbnail_height?: number;
  url?: string;
  version?: string;
  width?: number;
  height?: number;
};

function mapOembedError(status: number, message: string): ProviderError {
  if (status === 404) {
    return new ProviderError(
      "That TikTok video is not public or was removed.",
      "NOT_FOUND",
      404,
    );
  }
  if (status === 401 || status === 403) {
    return new ProviderError(
      "TikTok rejected the oEmbed request. The video may be private or region-restricted.",
      "NOT_FOUND",
      404,
    );
  }
  if (status === 429) {
    return new ProviderError(
      "TikTok oEmbed rate limit hit. Try again shortly.",
      "QUOTA",
      429,
    );
  }
  return new ProviderError(
    message || "TikTok oEmbed request failed.",
    "UPSTREAM",
    status >= 400 ? status : 502,
  );
}

/** Public oEmbed lookup — no credentials needed (P0 path). */
export async function fetchTiktokOembedVideo(videoUrl: string): Promise<TiktokOembedVideo> {
  const url = new URL(OEMBED_BASE);
  url.searchParams.set("url", videoUrl);

  let response: Response;
  try {
    response = await fetch(url, {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    throw new ProviderError(
      "Could not reach TikTok. Check your connection and try again.",
      "UPSTREAM",
      502,
    );
  }
  const body = (await response.json().catch(() => ({}))) as TiktokOembedVideo & {
    message?: string;
  };
  if (!response.ok) {
    throw mapOembedError(response.status, body.message ?? "");
  }
  return body;
}

/** Follow only the official redirect of a vm/vt short link to its canonical URL. */
export async function resolveTiktokShortLink(shortUrl: string): Promise<string> {
  let response: Response;
  try {
    response = await fetch(shortUrl, {
      method: "GET",
      redirect: "follow",
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    throw new ProviderError(
      "That TikTok short link could not be resolved. Paste the full tiktok.com URL instead.",
      "INVALID",
      400,
    );
  }
  const finalUrl = response.url;
  const reparsed = parseTiktokVideoUrl(finalUrl);
  if (reparsed?.kind === "content") return reparsed.sourceId;
  throw new ProviderError(
    "That TikTok short link does not resolve to a public video. Paste the full tiktok.com/@user/video/<id> URL instead.",
    "INVALID",
    400,
  );
}
