import { AuthError, firebaseMessageToAuthError } from "@/lib/auth/errors";

function firebaseApiKey(): string | undefined {
  const key = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  return key && key.length > 0 ? key : undefined;
}

export function isFirebaseAuthConfigured(): boolean {
  return Boolean(firebaseApiKey() && process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID);
}

export function isFirebaseAuthEnabled(): boolean {
  if (process.env.AUTH_MODE === "local") return false;
  return isFirebaseAuthConfigured();
}

export type FirebaseAuthResult = {
  localId: string;
  email?: string;
  displayName?: string;
  idToken: string;
  refreshToken: string;
};

type IdentityErrorBody = {
  error?: { message?: string };
};

function readErrorMessage(json: IdentityErrorBody, fallback: string) {
  return json.error?.message || fallback;
}

async function identityToolkit(path: string, body: Record<string, unknown>): Promise<FirebaseAuthResult> {
  const key = firebaseApiKey();
  if (!key) throw new AuthError("Firebase API key is not configured.", 500);

  const response = await fetch(`https://identitytoolkit.googleapis.com/v1/${path}?key=${key}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = (await response.json()) as IdentityErrorBody & Partial<FirebaseAuthResult>;
  if (!response.ok) {
    throw firebaseMessageToAuthError(readErrorMessage(json, "Firebase auth failed."));
  }
  if (!json.localId || !json.idToken || !json.refreshToken) {
    throw new AuthError("Firebase returned an incomplete auth response.", 502);
  }
  return {
    localId: json.localId,
    email: json.email,
    displayName: json.displayName,
    idToken: json.idToken,
    refreshToken: json.refreshToken,
  };
}

export async function firebaseSignInAnonymously() {
  return identityToolkit("accounts:signUp", { returnSecureToken: true });
}

export async function firebaseSignUp(email: string, password: string, displayName?: string) {
  return identityToolkit("accounts:signUp", {
    email,
    password,
    displayName,
    returnSecureToken: true,
  });
}

export async function firebaseSignIn(email: string, password: string) {
  return identityToolkit("accounts:signInWithPassword", {
    email,
    password,
    returnSecureToken: true,
  });
}

export async function firebaseRefresh(refreshToken: string): Promise<FirebaseAuthResult> {
  const key = firebaseApiKey();
  if (!key) throw new AuthError("Firebase API key is not configured.", 500);

  const response = await fetch(`https://securetoken.googleapis.com/v1/token?key=${key}`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    }),
  });
  const json = (await response.json()) as IdentityErrorBody & {
    user_id?: string;
    id_token?: string;
    refresh_token?: string;
  };
  if (!response.ok || !json.user_id || !json.id_token || !json.refresh_token) {
    throw firebaseMessageToAuthError(readErrorMessage(json, "Firebase session expired."));
  }
  return {
    localId: json.user_id,
    idToken: json.id_token,
    refreshToken: json.refresh_token,
  };
}

export async function firebaseUpgradeAnonymous(input: {
  refreshToken: string;
  email: string;
  password: string;
  displayName: string;
}) {
  const refreshed = await firebaseRefresh(input.refreshToken);
  return identityToolkit("accounts:update", {
    idToken: refreshed.idToken,
    email: input.email,
    password: input.password,
    displayName: input.displayName,
    returnSecureToken: true,
  });
}

export async function firebaseLookup(idToken: string): Promise<{
  displayName: string | null;
  email: string | null;
  createdAt: string;
}> {
  const key = firebaseApiKey();
  if (!key) throw new AuthError("Firebase API key is not configured.", 500);

  const response = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${key}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
    },
  );
  const json = (await response.json()) as IdentityErrorBody & {
    users?: Array<{ displayName?: string; email?: string; createdAt?: string }>;
  };
  if (!response.ok) {
    throw firebaseMessageToAuthError(readErrorMessage(json, "Unable to load account."));
  }
  const profile = json.users?.[0];
  const createdMs = profile?.createdAt ? Number(profile.createdAt) : Date.now();
  return {
    displayName: profile?.displayName ?? null,
    email: profile?.email ?? null,
    createdAt: Number.isFinite(createdMs) ? new Date(createdMs).toISOString() : new Date().toISOString(),
  };
}
