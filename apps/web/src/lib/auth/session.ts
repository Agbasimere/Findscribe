import { EncryptJWT, jwtDecrypt } from "jose";
import type { SessionUser } from "@findscribe/shared";

export const SESSION_COOKIE = "fs_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 14;

function sessionSecret(): string {
  const fromEnv = process.env.SESSION_SECRET;
  if (fromEnv && fromEnv.length > 0) return fromEnv;
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET is required in production.");
  }
  return "findscribe-dev-session-key";
}

async function secretKey(): Promise<Uint8Array> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(sessionSecret()),
  );
  return new Uint8Array(digest);
}

export async function encryptSession(user: SessionUser): Promise<string> {
  return new EncryptJWT({ user })
    .setProtectedHeader({ alg: "dir", enc: "A256GCM" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .encrypt(await secretKey());
}

export async function decryptSession(token: string): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtDecrypt(token, await secretKey());
    const user = payload["user"];
    if (!user || typeof user !== "object") return null;
    return user as SessionUser;
  } catch {
    return null;
  }
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  };
}
