import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseEnv } from "@/lib/supabase/env";

// Runs before every matching request (Next.js 16 renamed "middleware" to "proxy").
// It has two jobs:
//   1. Refresh the Supabase session, so the cookies never go stale.
//   2. Send people to the right place: "/" goes to the dashboard or login,
//      signed-out visitors can't open the dashboard, and signed-in users
//      skip the login and sign-up pages.
const PROTECTED = ["/dashboard"];
const AUTH_PAGES = ["/login", "/signup"];

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const { url, key } = getSupabaseEnv();

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        // Put refreshed cookies on the request (so this render sees them)
        // and on the response (so the browser stores them).
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
        Object.entries(headers ?? {}).forEach(([k, v]) => response.headers.set(k, v));
      },
    },
  });

  // getClaims() checks the token's signature, so it can't be faked by
  // editing a cookie. Don't put other code between createServerClient and this call.
  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims);
  const path = request.nextUrl.pathname;

  const redirectTo = (target: string) => {
    const redirect = NextResponse.redirect(new URL(target, request.url));
    // Keep any refreshed session cookies on the redirect too.
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    return redirect;
  };

  if (!signedIn && PROTECTED.some((p) => path.startsWith(p))) {
    return redirectTo(`/login?next=${encodeURIComponent(path)}`);
  }
  if (path === "/") {
    return redirectTo(signedIn ? "/dashboard" : "/login");
  }
  if (signedIn && AUTH_PAGES.includes(path)) {
    return redirectTo("/dashboard");
  }

  return response;
}

export const config = {
  // Skip static files and images; run on everything else.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
