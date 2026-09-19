import { ProviderError } from "@/lib/providers/types";
import { facebookToken } from "@/lib/providers/facebook/key";

const GRAPH_BASE = "https://graph.facebook.com";
const GRAPH_VERSION = "v21.0";

type GraphErrorBody = {
  error?: {
    message?: string;
    type?: string;
    code?: number;
    error_subcode?: number;
  };
};

export type FacebookOembedVideo = {
  author_name?: string;
  author_url?: string;
  html?: string;
  provider_name?: string;
  title?: string;
  url?: string;
  version?: string;
  width?: number;
  height?: number;
};

function mapGraphError(status: number, body: GraphErrorBody): ProviderError {
  const error = body.error;
  const message = error?.message ?? "Facebook Graph API request failed.";
  const code = error?.code;
  const subcode = error?.error_subcode;

  // 806 / "unknown" id → the video is gone, private, or never existed.
  if (status === 404 || code === 806) {
    return new ProviderError(
      "That Facebook video is not public or was removed.",
      "NOT_FOUND",
      404,
    );
  }

  // Invalid or expired app token / missing permissions for this call.
  if (code === 190 || subcode === 463 || subcode === 460 || status === 401) {
    return new ProviderError(
      "The FindScribe Meta app token was rejected. Check FACEBOOK_ACCESS_TOKEN (or FACEBOOK_APP_ID + FACEBOOK_CLIENT_TOKEN).",
      "NEEDS_CREDENTIALS",
      503,
    );
  }

  // 200 = permissions error (e.g. Page Public Content Access missing on a node call).
  if (code === 200) {
    return new ProviderError(
      "Facebook needs the Page Public Content Access permission (Meta App Review) for that request.",
      "UNSUPPORTED",
      501,
    );
  }

  // 4 app-level / 17 user-level / 32 page-level rate limits, 613 calls-per-second.
  if (code === 4 || code === 17 || code === 32 || code === 613 || status === 429) {
    return new ProviderError(
      "Facebook Graph API rate limit hit. Try again shortly.",
      "QUOTA",
      429,
    );
  }

  return new ProviderError(message, "UPSTREAM", status >= 400 ? status : 502);
}

export async function fetchFacebookOembedVideo(videoUrl: string): Promise<FacebookOembedVideo> {
  const token = facebookToken();
  const url = new URL(`${GRAPH_BASE}/${GRAPH_VERSION}/oembed_video`);
  url.searchParams.set("url", videoUrl);
  url.searchParams.set("access_token", token);

  const response = await fetch(url, { cache: "no-store" });
  const body = (await response.json().catch(() => ({}))) as FacebookOembedVideo & GraphErrorBody;
  if (!response.ok || body.error) {
    throw mapGraphError(response.status, body);
  }
  return body;
}

/** Follow only the official redirect of an fb.watch short link to its canonical URL. */
export async function resolveFacebookShortLink(shortUrl: string): Promise<string> {
  try {
    const response = await fetch(shortUrl, {
      method: "GET",
      redirect: "follow",
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    const finalUrl = response.url;
    if (finalUrl && !finalUrl.includes("fb.watch") && !finalUrl.includes("login")) {
      return finalUrl;
    }
  } catch {
    // fall through to the error below
  }
  throw new ProviderError(
    "That fb.watch link could not be resolved. Paste the full facebook.com URL instead.",
    "INVALID",
    400,
  );
}
