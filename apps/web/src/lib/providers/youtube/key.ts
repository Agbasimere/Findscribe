import { parseServerEnv } from "@findscribe/shared/env";
import { ProviderError } from "@/lib/providers/types";

export function youtubeApiKey(): string {
  const env = parseServerEnv(process.env);
  const key = env.YOUTUBE_API_KEY ?? env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!key) {
    throw new ProviderError(
      "YouTube search needs a Data API key. Add YOUTUBE_API_KEY in apps/web/.env.local (or enable YouTube Data API v3 on your Firebase Google Cloud project so the existing web API key can be used).",
      "NEEDS_CREDENTIALS",
      503,
    );
  }
  return key;
}
