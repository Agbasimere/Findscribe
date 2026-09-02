import { searchViralCreatorsInputSchema } from "@findscribe/shared";
import { errorResponse, jsonWithSession, requireSessionUser, runChargedAction } from "@/lib/billing/paid-action";
import { saveCreatorSearch } from "@/lib/library/queries";
import { requireCapability } from "@/lib/providers/registry";

export async function POST(request: Request) {
  let user;
  try {
    user = await requireSessionUser();
    const input = searchViralCreatorsInputSchema.parse(await request.json());
    const adapter = requireCapability(input.platform, "searchCreators");
    const userId = user.uid;
    const { data, session } = await runChargedAction({
      user,
      actionType: "search",
      idempotencyKey: input.idempotencyKey,
      work: async () => {
        const results = await adapter.searchCreators({
          keywords: input.keywords,
          minSubscribers: input.minSubscribers,
        });
        const title = input.keywords?.trim()
          ? `Creators · ${input.keywords.trim()}`
          : "YouTube creators";
        await saveCreatorSearch({
          id: input.idempotencyKey,
          userId,
          platform: input.platform,
          title,
          query: input,
          results,
        });
        return { results, title };
      },
    });
    return jsonWithSession(session, data);
  } catch (error) {
    return errorResponse(error, user);
  }
}
