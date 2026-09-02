import { ProviderError } from "@/lib/providers/types";
import { errorResponse, jsonWithSession, requireSessionUser } from "@/lib/billing/paid-action";
import { getSearch } from "@/lib/library/queries";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  let user;
  try {
    user = await requireSessionUser();
    const { id } = await context.params;
    const found = await getSearch(id, user.uid);
    if (!found) {
      throw new ProviderError("Saved search not found.", "NOT_FOUND", 404);
    }
    return jsonWithSession(user, found);
  } catch (error) {
    return errorResponse(error, user);
  }
}
