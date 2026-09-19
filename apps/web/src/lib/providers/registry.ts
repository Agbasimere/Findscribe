import type { Platform } from "@findscribe/shared";
import { providerSupports, unsupportedProviderMessage, type ProviderCapability } from "@findscribe/shared";
import { ProviderError, type ProviderAdapter } from "@/lib/providers/types";
import { youtubeAdapter } from "@/lib/providers/youtube/adapter";
import { facebookAdapter } from "@/lib/providers/facebook/adapter";
import { tiktokAdapter } from "@/lib/providers/tiktok/adapter";
import { unsupportedAdapter } from "@/lib/providers/unsupported";

const adapters: Record<Platform, ProviderAdapter> = {
  youtube: youtubeAdapter,
  instagram: unsupportedAdapter("instagram"),
  tiktok: tiktokAdapter,
  facebook: facebookAdapter,
};

export function getAdapter(platform: Platform): ProviderAdapter {
  return adapters[platform];
}

export function requireCapability(platform: Platform, capability: ProviderCapability): ProviderAdapter {
  if (!providerSupports(platform, capability)) {
    throw new ProviderError(unsupportedProviderMessage(platform), "UNSUPPORTED", 501);
  }
  return getAdapter(platform);
}

export function providerCatalog() {
  return (Object.keys(adapters) as Platform[]).map((id) => ({
    id,
    capabilities: adapters[id].capabilities,
    available: adapters[id].capabilities.length > 0,
  }));
}
