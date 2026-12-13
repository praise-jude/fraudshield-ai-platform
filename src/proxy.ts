import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

const PUBLIC_PATHS = [
  "/auth/sign-in",
  "/auth/sign-up",
  "/auth/verify-email",
  "/auth/forgot-password",
  "/auth/reset-password",
  "/auth/callback",
  // Free public scam checker, no account needed.
  "/check",
  // Trust Passport pages are deliberately public — anyone can view a
  // published passport or the fraud map without an account.
  "/trust",
];

export async function proxy(request: NextRequest) {
  const { response, user } = await updateSession(request);

  const path = request.nextUrl.pathname;
  const isApi = path.startsWith("/api/");
  // "/" is the public marketing page (src/app/page.tsx) — it handles its own
  // authed-user redirect to /dashboard, so it isn't in PUBLIC_PATHS' prefix
  // match (that would also whitelist every /auth/* etc. via startsWith("/")).
  const isPublic = path === "/" || PUBLIC_PATHS.some((p) => path.startsWith(p));

  if (user && path === "/") {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    const redirect = NextResponse.redirect(url);
    // Keep any session cookies that were just refreshed.
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    return redirect;
  }

  // API routes always get a refreshed session cookie (so their own server
  // client sees it) but return 401 JSON via requireRole rather than a
  // redirect — handled per-route, not here.
  if (!user && !isApi && !isPublic) {
    const url = request.nextUrl.clone();
    url.pathname = "/auth/sign-in";
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|robots.txt|sitemap.xml|opengraph-image|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
