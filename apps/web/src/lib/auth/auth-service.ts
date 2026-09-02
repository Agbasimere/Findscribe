import type { SessionUser } from "@findscribe/shared";
import { AuthError } from "@/lib/auth/errors";
import {
  firebaseLookup,
  firebaseSignIn,
  firebaseSignUp,
  firebaseUpgradeAnonymous,
  isFirebaseAuthEnabled,
} from "@/lib/auth/firebase-rest";
import {
  findLocalUserByEmail,
  saveLocalUser,
  verifyLocalPassword,
} from "@/lib/auth/local-users";

export { AuthError };

function toRegisteredUser(input: {
  uid: string;
  email: string;
  displayName: string;
  createdAt: string;
  firebaseRefreshToken?: string;
}): SessionUser {
  return {
    uid: input.uid,
    email: input.email,
    displayName: input.displayName,
    isAnonymous: false,
    plan: "free",
    guestActionsUsed: 0,
    createdAt: input.createdAt,
    firebaseRefreshToken: input.firebaseRefreshToken,
  };
}

export async function registerAccount(input: {
  email: string;
  password: string;
  displayName?: string;
  current: SessionUser | null;
}): Promise<SessionUser> {
  const email = input.email.toLowerCase();
  const displayName = input.displayName?.trim() || email.split("@")[0] || "Creator";

  if (isFirebaseAuthEnabled()) {
    if (input.current?.isAnonymous && input.current.firebaseRefreshToken) {
      try {
        const upgraded = await firebaseUpgradeAnonymous({
          refreshToken: input.current.firebaseRefreshToken,
          email,
          password: input.password,
          displayName,
        });
        return toRegisteredUser({
          uid: upgraded.localId,
          email,
          displayName,
          createdAt: input.current.createdAt,
          firebaseRefreshToken: upgraded.refreshToken,
        });
      } catch (error) {
        if (error instanceof AuthError && error.status === 409) throw error;
      }
    }

    const created = await firebaseSignUp(email, input.password, displayName);
    return toRegisteredUser({
      uid: created.localId,
      email,
      displayName,
      createdAt: new Date().toISOString(),
      firebaseRefreshToken: created.refreshToken,
    });
  }

  const existing = await findLocalUserByEmail(email);
  if (existing) throw new AuthError("An account with that email already exists.", 409);

  const uid = input.current?.isAnonymous ? input.current.uid : crypto.randomUUID();
  await saveLocalUser({ uid, email, password: input.password, displayName });

  return toRegisteredUser({
    uid,
    email,
    displayName,
    createdAt: input.current?.createdAt ?? new Date().toISOString(),
  });
}

export async function loginAccount(input: {
  email: string;
  password: string;
}): Promise<SessionUser> {
  const email = input.email.toLowerCase();

  if (isFirebaseAuthEnabled()) {
    const result = await firebaseSignIn(email, input.password);
    const profile = await firebaseLookup(result.idToken);
    return toRegisteredUser({
      uid: result.localId,
      email: profile.email ?? email,
      displayName: profile.displayName ?? email.split("@")[0] ?? "Creator",
      createdAt: profile.createdAt,
      firebaseRefreshToken: result.refreshToken,
    });
  }

  const stored = await findLocalUserByEmail(email);
  if (!stored || !(await verifyLocalPassword(stored, input.password))) {
    throw new AuthError("Invalid email or password.", 401);
  }

  return toRegisteredUser({
    uid: stored.uid,
    email: stored.email,
    displayName: stored.displayName ?? email.split("@")[0] ?? "Creator",
    createdAt: stored.createdAt,
  });
}
