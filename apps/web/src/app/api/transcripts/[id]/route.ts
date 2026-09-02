import { ProviderError } from "@/lib/providers/types";
import { errorResponse, jsonWithSession, requireSessionUser } from "@/lib/billing/paid-action";
import { getTranscript } from "@/lib/library/queries";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  let user;
  try {
    user = await requireSessionUser();
    const { id } = await context.params;
    const transcript = await getTranscript(id, user.uid);
    if (!transcript) {
      throw new ProviderError("Transcript not found.", "NOT_FOUND", 404);
    }
    return jsonWithSession(user, { transcript });
  } catch (error) {
    return errorResponse(error, user);
  }
}
