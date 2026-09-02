import { parseSupportedSourceUrl, resolveSourceInputSchema } from "@findscribe/shared";
import { errorResponse, jsonWithSession, requireSessionUser } from "@/lib/billing/paid-action";
import { requireCapability } from "@/lib/providers/registry";
import { ProviderError } from "@/lib/providers/types";

export async function POST(request: Request) {
  let user;
  try {
    user = await requireSessionUser();
    const input = resolveSourceInputSchema.parse(await request.json());
    const parsed = parseSupportedSourceUrl(input.url);
    if (!parsed) {
      throw new ProviderError(
        "Only YouTube video, Shorts, channel, and @handle URLs can be ingested right now.",
        "UNSUPPORTED",
        501,
      );
    }
    const adapter = requireCapability(parsed.provider, "resolveSource");
    const source = await adapter.resolveSource(input.url);
    let preview = null;
    if (source.kind === "content") {
      preview = { content: await adapter.getContent(source.sourceId) };
    } else {
      preview = { channelId: source.sourceId };
    }
    return jsonWithSession(user, { source, preview });
  } catch (error) {
    return errorResponse(error, user);
  }
}
