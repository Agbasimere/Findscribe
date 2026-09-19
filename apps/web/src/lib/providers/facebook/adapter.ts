import { PROVIDER_CAPABILITIES } from "@findscribe/shared";
import { ProviderError, type ProviderAdapter } from "@/lib/providers/types";
import { fetchFacebookOembedVideo, resolveFacebookShortLink } from "@/lib/providers/facebook/client";
import { toContent } from "@/lib/providers/facebook/normalize";
import { isPersonalProfileUrl, parseFacebookVideoUrl } from "@/lib/providers/facebook/url";

const PPCA_BLOCKED_MESSAGE =
  "Facebook search needs Page Public Content Access, which is gated by Meta App Review. " +
  "URL ingest (paste a public Facebook video or Reel link) works today; search stays off until Meta grants the permission.";

const INVALID_URL_MESSAGE =
  "Paste a public Facebook Page video, /watch, or Reel URL. " +
  "Personal profile URLs are not supported.";

export const facebookAdapter: ProviderAdapter = {
  id: "facebook",
  capabilities: PROVIDER_CAPABILITIES.facebook,

  async searchContent() {
    throw new ProviderError(PPCA_BLOCKED_MESSAGE, "UNSUPPORTED", 501);
  },

  async searchCreators() {
    throw new ProviderError(PPCA_BLOCKED_MESSAGE, "UNSUPPORTED", 501);
  },

  async resolveSource(url) {
    if (isPersonalProfileUrl(url)) {
      throw new ProviderError(
        "Personal Facebook profile URLs are not supported. Paste a public Page video or Reel URL.",
        "INVALID",
        400,
      );
    }
    const parsed = parseFacebookVideoUrl(url);
    if (!parsed) {
      throw new ProviderError(INVALID_URL_MESSAGE, "INVALID", 400);
    }
    if (parsed.kind === "shortlink") {
      const canonical = await resolveFacebookShortLink(parsed.url);
      const reparsed = parseFacebookVideoUrl(canonical);
      if (!reparsed || reparsed.kind !== "content") {
        throw new ProviderError(
          "That fb.watch link does not resolve to a public Facebook video. Paste the full facebook.com URL.",
          "INVALID",
          400,
        );
      }
      return { kind: "content", provider: "facebook", sourceId: reparsed.sourceId };
    }
    return { kind: "content", provider: "facebook", sourceId: parsed.sourceId };
  },

  async resolveCreatorId() {
    throw new ProviderError(
      "Facebook creator lookup needs Page Public Content Access (Meta App Review). Not available yet.",
      "UNSUPPORTED",
      501,
    );
  },

  async getContent(sourceId) {
    const oembed = await fetchFacebookOembedVideo(sourceId);
    return toContent(oembed, sourceId);
  },

  async listCreatorContent() {
    throw new ProviderError(PPCA_BLOCKED_MESSAGE, "UNSUPPORTED", 501);
  },

  async getCaptions() {
    throw new ProviderError(
      "Facebook does not expose captions through the public Graph API. Paste the transcript or upload an SRT/VTT instead.",
      "NO_CAPTIONS",
      404,
    );
  },
};
