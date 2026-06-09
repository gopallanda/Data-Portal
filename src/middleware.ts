/**
 * Next.js Middleware - Route Protection
 *
 * Runs on EVERY request before the page loads.
 * Responsibilities:
 * 1. Refresh Supabase auth session (keeps users logged in)
 * 2. Redirect unauthenticated users away from protected routes
 * 3. Enforce role-based access (admin vs user routes)
 *
 * Route protection matrix:
 * - /admin/*     → admin only
 * - /dashboard, /profile → any authenticated user
 * - /login, /signup, etc. → public (redirect if already logged in)
 */
import { type NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

/** Routes that require any authenticated user */
const PROTECTED_ROUTES = ["/dashboard", "/profile"];

/** Public admin login — must stay accessible without admin role */
const ADMIN_LOGIN_ROUTE = "/admin/login";

/** Routes that require admin role (excludes /admin/login) */
const ADMIN_ROUTES = ["/admin"];

/** Public auth routes - redirect to dashboard if already logged in */
const AUTH_ROUTES = ["/login", "/signup", "/forgot-password", ADMIN_LOGIN_ROUTE];

export async function middleware(request: NextRequest) {
  const { supabaseResponse, user, supabase } = await updateSession(request);
  const pathname = request.nextUrl.pathname;

  const isProtected = PROTECTED_ROUTES.some((route) =>
    pathname.startsWith(route)
  );
  const isAdminLogin = pathname === ADMIN_LOGIN_ROUTE;
  const isAdminRoute =
    ADMIN_ROUTES.some((route) => pathname.startsWith(route)) && !isAdminLogin;
  const isAuthRoute = AUTH_ROUTES.some((route) =>
    pathname.startsWith(route)
  );

  // Unauthenticated user trying to access protected routes
  if (!user && (isProtected || isAdminRoute)) {
    const url = request.nextUrl.clone();
    url.pathname = isAdminRoute ? ADMIN_LOGIN_ROUTE : "/login";
    url.searchParams.set("redirect", pathname);
    return NextResponse.redirect(url);
  }

  // Authenticated user on auth pages → redirect based on role
  if (user && isAuthRoute) {
    const url = request.nextUrl.clone();
    if (isAdminLogin) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();
      url.pathname = profile?.role === "admin" ? "/admin" : "/dashboard";
    } else {
      url.pathname = "/dashboard";
    }
    return NextResponse.redirect(url);
  }

  // Admin route protection - check role from profiles table
  if (user && isAdminRoute) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, is_active")
      .eq("id", user.id)
      .single();

    if (!profile || profile.role !== "admin" || !profile.is_active) {
      const url = request.nextUrl.clone();
      url.pathname = "/dashboard";
      return NextResponse.redirect(url);
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    /*
     * Match all routes except static files and Next.js internals
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
