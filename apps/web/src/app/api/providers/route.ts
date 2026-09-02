import { jsonWithSession, requireSessionUser, errorResponse } from "@/lib/billing/paid-action";
import { providerCatalog } from "@/lib/providers/registry";

export async function GET() {
  let user;
  try {
    user = await requireSessionUser();
    return jsonWithSession(user, { providers: providerCatalog() });
  } catch (error) {
    return errorResponse(error, user);
  }
}
