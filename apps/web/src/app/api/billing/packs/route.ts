import { CREDIT_PACKS, purchaseCreditPackInputSchema } from "@findscribe/shared";
import {
  errorResponse,
  jsonWithSession,
  PaidActionError,
  requireSessionUser,
} from "@/lib/billing/paid-action";
import { listCreditActivity, purchaseCreditPack } from "@/lib/credits/ledger";

export async function GET() {
  let user;
  try {
    user = await requireSessionUser();
    if (user.isAnonymous) {
      return jsonWithSession(user, {
        packs: CREDIT_PACKS,
        account: null,
        transactions: [],
      });
    }
    const { account, transactions } = await listCreditActivity(user.uid);
    return jsonWithSession(user, { packs: CREDIT_PACKS, account, transactions });
  } catch (error) {
    return errorResponse(error, user);
  }
}

export async function POST(request: Request) {
  let user;
  try {
    user = await requireSessionUser();
    if (user.isAnonymous) {
      throw new PaidActionError("Create an account to add credits.", 401, "UNAUTHORIZED");
    }
    const input = purchaseCreditPackInputSchema.parse(await request.json());
    const result = await purchaseCreditPack({
      uid: user.uid,
      packId: input.packId,
      idempotencyKey: input.idempotencyKey,
    });
    const { transactions } = await listCreditActivity(user.uid);
    return jsonWithSession(user, {
      account: result.account,
      creditsAdded: result.creditsAdded,
      transactions,
    });
  } catch (error) {
    return errorResponse(error, user);
  }
}
