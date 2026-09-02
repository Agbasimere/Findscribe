/** Guest free-action limits. Credit ledger is Phase 4; this only gates anonymous use. */

export const DEFAULT_GUEST_FREE_ACTIONS = 2;

export type PaidActionType = "search" | "transcribe" | "templatize";

export function remainingGuestActions(
  used: number,
  limit: number = DEFAULT_GUEST_FREE_ACTIONS,
): number {
  if (used < 0) return limit;
  return Math.max(0, limit - used);
}

export function canGuestPerformAction(
  used: number,
  limit: number = DEFAULT_GUEST_FREE_ACTIONS,
): boolean {
  return remainingGuestActions(used, limit) > 0;
}
