import { parseServerEnv } from "@findscribe/shared/env";
import { ProviderError } from "@/lib/providers/types";

export function facebookAppToken(): string {
  const env = parseServerEnv(process.env);
  const appId = env.FACEBOOK_APP_ID;
  const clientToken = env.FACEBOOK_CLIENT_TOKEN;
  if (!appId || !clientToken) {
    throw new ProviderError(
      "Facebook URL ingest needs the FindScribe Meta app credentials. Add FACEBOOK_APP_ID and FACEBOOK_CLIENT_TOKEN in apps/web/.env.local (server-side only).",
      "NEEDS_CREDENTIALS",
      503,
    );
  }
  return `${appId}|${clientToken}`;
}
