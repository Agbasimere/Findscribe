import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { SessionUser } from "@findscribe/shared";
import {
  decryptSession,
  encryptSession,
  SESSION_COOKIE,
  sessionCookieOptions,
} from "@/lib/auth/session";

export async function readSessionFromCookies(): Promise<SessionUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return decryptSession(token);
}

export async function applySession(response: NextResponse, user: SessionUser) {
  const token = await encryptSession(user);
  response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
  return response;
}

export function clearSession(response: NextResponse) {
  response.cookies.set(SESSION_COOKIE, "", { ...sessionCookieOptions(), maxAge: 0 });
  return response;
}
