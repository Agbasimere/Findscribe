import { PROVIDER_CAPABILITIES } from "@findscribe/shared";
import { ProviderError, type ProviderAdapter } from "@/lib/providers/types";
import { fetchTiktokOembedVideo, resolveTiktokShortLink } from "@/lib/providers/tiktok/client";
import { toContent } from "@/lib/providers/tiktok/normalize";
import { parseTiktokVideoUrl } from "@/lib/providers/tiktok/url";

const RESEARCH_BLOCKED_MESSAGE =
  "TikTok search needs Research API access, which is gated by TikTok approval. " +
  "URL ingest (paste a public TikTok video link) works today; search stays off until TikTok grants the permission.";

const INVALID_URL_MESSAGE =
  "Paste a public TikTok video URL like https://www.tiktok.com/@user/video/<id>. " +
  "Profile-only and photo URLs are not supported.";

export const tiktokAdapter: ProviderAdapter = {
  id: "tiktok",
  capabilities: PROVIDER_CAPABILITIES.tiktok,

  async searchContent() {
    throw new ProviderError(RESEARCH_BLOCKED_MESSAGE, "UNSUPPORTED", 501);
  },

  async searchCreators() {
    throw new ProviderError(RESEARCH_BLOCKED_MESSAGE, "UNSUPPORTED", 501);
  },

  async resolveSource(url) {
    const parsed = parseTiktokVideoUrl(url);
    if (!parsed) {
      throw new ProviderError(INVALID_URL_MESSAGE, "INVALID", 400);
    }
    if (parsed.kind === "shortlink") {
      const canonical = await resolveTiktokShortLink(parsed.url);
      return { kind: "content", provider: "tiktok", sourceId: canonical };
    }
    return { kind: "content", provider: "tiktok", sourceId: parsed.sourceId };
  },

  async resolveCreatorId() {
    throw new ProviderError(
      "TikTok creator lookup needs Research API approval. Not available yet.",
      "UNSUPPORTED",
      501,
    );
  },

  async getContent(sourceId) {
    const oembed = await fetchTiktokOembedVideo(sourceId);
    return toContent(oembed, sourceId);
  },

  async listCreatorContent() {
    throw new ProviderError(RESEARCH_BLOCKED_MESSAGE, "UNSUPPORTED", 501);
  },

  async getCaptions() {
    throw new ProviderError(
      "TikTok does not expose captions through a public API. Paste the transcript or upload an SRT/VTT instead.",
      "NO_CAPTIONS",
      409,
    );
  },
};
