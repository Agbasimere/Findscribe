import { parseServerEnv } from "@findscribe/shared/env";
import { ProviderError } from "@/lib/providers/types";

/**
 * TikTok Research API auth (P1/P2, later — see providers/tiktok/README.md).
 *
 * P0 oEmbed needs no credentials and never calls this helper.
 * Priority order:
 * 1. `TIKTOK_ACCESS_TOKEN` — bearer token for an approved Research API app.
 * 2. `TIKTOK_CLIENT_KEY` + `TIKTOK_CLIENT_SECRET` — app pair (mint/refresh
 *    happens against TikTok's OAuth endpoint when P1 lands; for now the pair
 *    being present is not enough to call the API, so we still throw).
 *
 * All server-only. Never expose under NEXT_PUBLIC_.
 */
export function tiktokToken(): string {
  const env = parseServerEnv(process.env);
  if (env.TIKTOK_ACCESS_TOKEN) return env.TIKTOK_ACCESS_TOKEN;
  throw new ProviderError(
    "TikTok search needs Research API access. Ask the owner for TIKTOK_ACCESS_TOKEN (approved researcher app) — see providers/tiktok/README.md. URL ingest keeps working without it.",
    "NEEDS_CREDENTIALS",
    503,
  );
}
