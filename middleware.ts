import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, verifyToken } from "@/lib/auth";

/**
 * Next.js Middleware (runs on the Edge runtime).
 * Because it runs on the Edge, it uses jose via verifyToken() and NEVER
 * imports Node-only APIs like fs or bcryptjs.
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = token ? await verifyToken(token) : null;

  const isProtectedRoute =
    pathname.startsWith("/dashboard") || pathname.startsWith("/inventory");

  // 1. Block unauthenticated visitors from protected routes and send them to /login
  if (isProtectedRoute && !session) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 2. Redirect already-authenticated users away from /login to /dashboard
  if (pathname === "/login" && session) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // 3. Optional admin-only route protection example:
  // If you add an /admin/* section in the future, include "/admin/:path*" in
  // config.matcher below and enforce the admin role claim here:
  //
  // if (pathname.startsWith("/admin")) {
  //   if (!session) {
  //     return NextResponse.redirect(new URL("/login", request.url));
  //   }
  //   if (session.role !== "admin") {
  //     return NextResponse.redirect(new URL("/dashboard", request.url));
  //   }
  // }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/inventory/:path*", "/login"],
};
