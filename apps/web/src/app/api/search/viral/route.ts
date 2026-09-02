import { searchViralContentInputSchema } from "@findscribe/shared";
import { dateRangeLabel } from "@findscribe/shared";
import { errorResponse, jsonWithSession, requireSessionUser, runChargedAction } from "@/lib/billing/paid-action";
import { saveContentSearch } from "@/lib/library/queries";
import { lastYoutubeSource } from "@/lib/providers/youtube/adapter";
import { requireCapability } from "@/lib/providers/registry";

export async function POST(request: Request) {
  let user;
  try {
    user = await requireSessionUser();
    const input = searchViralContentInputSchema.parse(await request.json());
    const adapter = requireCapability(input.platform, "searchContent");
    const userId = user.uid;
    const { data, session } = await runChargedAction({
      user,
      actionType: "search",
      idempotencyKey: input.idempotencyKey,
      work: async () => {
        const results = await adapter.searchContent({
          keywords: input.keywords,
          minViews: input.minViews,
          minLikes: input.minLikes,
          dateRange: input.dateRange,
          channelId: input.channelId,
        });
        const title = input.keywords?.trim()
          ? `${input.keywords.trim()} · ${dateRangeLabel(input.dateRange)}`
          : `YouTube viral · ${dateRangeLabel(input.dateRange)}`;
        await saveContentSearch({
          id: input.idempotencyKey,
          userId,
          platform: input.platform,
          title,
          query: input,
          results,
        });
        return { results, title, source: lastYoutubeSource() };
      },
    });
    return jsonWithSession(session, data);
  } catch (error) {
    return errorResponse(error, user);
  }
}
