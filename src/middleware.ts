import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE, isValidSessionToken } from "@/lib/auth";

// Protect the admin dashboard and admin API. The login page and login API are
// intentionally excluded so users can authenticate.
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const authed = await isValidSessionToken(token);

  if (authed) return NextResponse.next();

  // Unauthenticated requests to the admin API get a 401.
  if (pathname.startsWith("/api/admin")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Unauthenticated requests to admin pages get redirected to login.
  const loginUrl = new URL("/admin/login", request.url);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  // Match admin pages and admin API, but exclude the login page and login/logout API.
  matcher: [
    "/admin/((?!login).*)",
    "/admin",
    "/api/admin/reservations/:path*",
  ],
};
