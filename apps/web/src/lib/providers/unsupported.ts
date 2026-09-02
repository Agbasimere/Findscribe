import { PROVIDER_CAPABILITIES, unsupportedProviderMessage, type Platform } from "@findscribe/shared";
import { ProviderError, type ProviderAdapter } from "@/lib/providers/types";

export function unsupportedAdapter(platform: Platform): ProviderAdapter {
  const fail = (): never => {
    throw new ProviderError(unsupportedProviderMessage(platform), "UNSUPPORTED", 501);
  };
  return {
    id: platform,
    capabilities: PROVIDER_CAPABILITIES[platform],
    searchContent: fail,
    searchCreators: fail,
    resolveSource: fail,
    resolveCreatorId: fail,
    getContent: fail,
    listCreatorContent: fail,
    getCaptions: fail,
  };
}
