import { errorResponse, jsonWithSession, requireSessionUser } from "@/lib/billing/paid-action";
import { listActivity } from "@/lib/library/queries";

export async function GET() {
  let user;
  try {
    user = await requireSessionUser();
    const activity = await listActivity(user.uid);
    return jsonWithSession(user, { activity });
  } catch (error) {
    return errorResponse(error, user);
  }
}
