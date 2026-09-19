import type { Platform, ProviderCapability } from "./types";

export const PROVIDER_CAPABILITIES: Record<Platform, ProviderCapability[]> = {
  youtube: [
    "searchContent",
    "searchCreators",
    "resolveSource",
    "listCreatorContent",
    "getContent",
    "getCaptions",
  ],
  instagram: [],
  tiktok: ["resolveSource", "getContent", "getCaptions"],
  facebook: [],
};

export function providerSupports(platform: Platform, capability: ProviderCapability): boolean {
  return PROVIDER_CAPABILITIES[platform].includes(capability);
}

export function unsupportedProviderMessage(platform: Platform): string {
  const label = platform.charAt(0).toUpperCase() + platform.slice(1);
  return `${label} is not connected yet. Official APIs for this platform are still gated. Use YouTube for live search, captions, and templates.`;
}
