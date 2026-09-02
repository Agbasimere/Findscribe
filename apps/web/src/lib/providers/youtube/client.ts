import { ProviderError } from "@/lib/providers/types";
import { youtubeApiKey } from "@/lib/providers/youtube/key";

const YT_API = "https://www.googleapis.com/youtube/v3";

type YtErrorBody = {
  error?: {
    message?: string;
    errors?: Array<{ reason?: string; message?: string }>;
  };
};

function mapYoutubeError(status: number, body: YtErrorBody): ProviderError {
  const reason = body.error?.errors?.[0]?.reason ?? "";
  const message = body.error?.message ?? "YouTube Data API request failed.";
  if (reason === "quotaExceeded" || message.toLowerCase().includes("quota")) {
    return new ProviderError(
      "YouTube Data API quota is exhausted for today. Try again tomorrow or use a dedicated API key with quota on your Google Cloud project.",
      "QUOTA",
      429,
    );
  }
  if (reason === "forbidden" || message.toLowerCase().includes("are blocked")) {
    return new ProviderError(
      "This API key is not allowed to call YouTube Data API v3. In Google Cloud → APIs & Services → Credentials, open the key, set Application restrictions to None (for local), and under API restrictions allow YouTube Data API v3. Firebase browser keys are often locked to Identity Toolkit only — create a separate server key named FindScribe YouTube.",
      "NEEDS_CREDENTIALS",
      403,
    );
  }
  if (
    status === 403 ||
    reason === "accessNotConfigured" ||
    message.includes("has not been used") ||
    message.includes("disabled")
  ) {
    return new ProviderError(
      "YouTube Data API v3 is not enabled for this key. In Google Cloud Console, enable YouTube Data API v3 on the same project as FindScribe, then add YOUTUBE_API_KEY (or reuse the Firebase web API key if it is not HTTP-referrer restricted).",
      "NEEDS_CREDENTIALS",
      503,
    );
  }
  if (status === 400 || reason === "keyInvalid") {
    return new ProviderError(
      "The YouTube API key was rejected. Add a valid YOUTUBE_API_KEY in apps/web/.env.local.",
      "NEEDS_CREDENTIALS",
      503,
    );
  }
  return new ProviderError(message, "UPSTREAM", status >= 400 ? status : 502);
}

export async function youtubeGet<T>(
  path: string,
  params: Record<string, string | undefined>,
): Promise<T> {
  const key = youtubeApiKey();
  const url = new URL(`${YT_API}/${path}`);
  url.searchParams.set("key", key);
  for (const [name, value] of Object.entries(params)) {
    if (value) url.searchParams.set(name, value);
  }
  const response = await fetch(url, { cache: "no-store" });
  const body = (await response.json()) as T & YtErrorBody;
  if (!response.ok || body.error) {
    throw mapYoutubeError(response.status, body);
  }
  return body;
}
