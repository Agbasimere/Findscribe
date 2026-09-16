import { emptyCreditAccount, remainingGuestActions, type PublicUser, type SessionUser } from "@findscribe/shared";
import { parseServerEnv } from "@findscribe/shared/env";
import { firebaseSignInAnonymously, isFirebaseAuthEnabled } from "@/lib/auth/firebase-rest";
import { creditCosts, grantStarterIfNeeded } from "@/lib/credits/ledger";
import { withCreditStore } from "@/lib/credits/store";

export function guestActionLimit(): number {
  return parseServerEnv(process.env).GUEST_FREE_ACTIONS;
}

export function toPublicUser(user: SessionUser): PublicUser {
  const safe = { ...user };
  delete safe.firebaseRefreshToken;
  const name =
    safe.displayName ?? (safe.email ? safe.email.split("@")[0] : null) ?? "Guest";
  const initials = name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return {
    ...safe,
    name,
    initials: initials || "G",
    planLabel: "Free Plan",
    guestActionsRemaining: safe.isAnonymous
      ? remainingGuestActions(safe.guestActionsUsed, guestActionLimit())
      : null,
    creditsRemaining: null,
    creditsReserved: null,
    lifetimeGranted: null,
    lifetimePurchased: null,
    creditCosts: creditCosts(),
  };
}

export async function presentUser(user: SessionUser): Promise<PublicUser> {
  const base = toPublicUser(user);
  if (user.isAnonymous) return base;
  const existing = await withCreditStore(
    (store) => store.accounts[user.uid] ?? emptyCreditAccount(user.uid),
    { persist: false },
  );
  const account = existing.lifetimeGranted > 0 ? existing : await grantStarterIfNeeded(user.uid);
  return {
    ...base,
    creditsRemaining: account.availableCredits,
    creditsReserved: account.reservedCredits,
    lifetimeGranted: account.lifetimeGranted,
    lifetimePurchased: account.lifetimePurchased,
  };
}

export function newGuestUser(): SessionUser {
  return {
    uid: crypto.randomUUID(),
    email: null,
    displayName: null,
    isAnonymous: true,
    plan: "free",
    guestActionsUsed: 0,
    createdAt: new Date().toISOString(),
  };
}

export async function createGuestUser(): Promise<SessionUser> {
  if (!isFirebaseAuthEnabled()) return newGuestUser();

  try {
    const result = await firebaseSignInAnonymously();
    return {
      uid: result.localId,
      email: null,
      displayName: null,
      isAnonymous: true,
      plan: "free",
      guestActionsUsed: 0,
      createdAt: new Date().toISOString(),
      firebaseRefreshToken: result.refreshToken,
    };
  } catch (error) {
    console.error("Firebase anonymous sign-in failed; using a local guest session.", error);
    return newGuestUser();
  }
}
