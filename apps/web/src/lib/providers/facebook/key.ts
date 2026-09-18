import { parseServerEnv } from "@findscribe/shared/env";
import { ProviderError } from "@/lib/providers/types";

/**
 * Facebook auth, in priority order (see providers/facebook/README.md):
 *
 * 1. `FACEBOOK_ACCESS_TOKEN` — a Page (or User) token generated from the Graph
 *    API Explorer by an app **tester** in dev/tester mode. This is what Lisa's
 *    adapter uses server-side.
 * 2. `FACEBOOK_APP_ID` + `FACEBOOK_CLIENT_TOKEN` — the app token pair, which is
 *    enough for the oEmbed endpoints without any tester token.
 *
 * Both are server-only. Never expose them under NEXT_PUBLIC_.
 */
export function facebookToken(): string {
  const env = parseServerEnv(process.env);
  const accessToken = env.FACEBOOK_ACCESS_TOKEN;
  if (accessToken) return accessToken;
  const appId = env.FACEBOOK_APP_ID;
  const clientToken = env.FACEBOOK_CLIENT_TOKEN;
  if (appId && clientToken) return `${appId}|${clientToken}`;
  throw new ProviderError(
    "Facebook URL ingest needs Meta credentials. Add FACEBOOK_ACCESS_TOKEN (a Graph API Explorer page/user token from dev/tester mode) or FACEBOOK_APP_ID + FACEBOOK_CLIENT_TOKEN in apps/web/.env.local (server-side only).",
    "NEEDS_CREDENTIALS",
    503,
  );
}
