import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// /api/* handles its own auth (401 from the proxy).
const PUBLIC_PATHS = ["/signin", "/signup", "/reset-password", "/api"];

function isPublicPath(pathname: string) {
  return PUBLIC_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`)
  );
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  // httpOnly refresh cookie set by /api/auth/login (readable here, not by browser JS)
  const isAuthenticated = Boolean(request.cookies.get("rk_rt")?.value);

  if (!isAuthenticated && !isPublicPath(pathname)) {
    const signInUrl = new URL("/signin", request.url);
    return NextResponse.redirect(signInUrl);
  }

  if (
    isAuthenticated &&
    (pathname === "/signin" || pathname === "/signup")
  ) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|images|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
