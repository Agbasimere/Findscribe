import { NextResponse, type NextRequest } from "next/server";
import { decryptSession, SESSION_COOKIE } from "@/lib/auth/session";
import { safeNextPath } from "@/lib/auth/paths";

export async function middleware(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? await decryptSession(token) : null;
  if (session && !session.isAnonymous) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = "/signup";
  url.search = `?next=${encodeURIComponent(safeNextPath(request.nextUrl.pathname + request.nextUrl.search))}`;
  const response = NextResponse.redirect(url);
  if (session?.isAnonymous) {
    response.cookies.set(SESSION_COOKIE, "", { path: "/", maxAge: 0 });
  }
  return response;
}

export const config = {
  matcher: ["/app", "/app/:path*"],
};
