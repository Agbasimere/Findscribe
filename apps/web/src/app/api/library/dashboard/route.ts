import { errorResponse, jsonWithSession, requireSessionUser } from "@/lib/billing/paid-action";
import { getDashboardSummary } from "@/lib/library/queries";

export async function GET() {
  let user;
  try {
    user = await requireSessionUser();
    const summary = await getDashboardSummary(user.uid);
    return jsonWithSession(user, summary);
  } catch (error) {
    return errorResponse(error, user);
  }
}
