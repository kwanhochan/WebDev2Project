/*
 * Author: Zain Ahmed
 * Date: December 8, 2026
 * Description:
 * This is the Next.js Proxy (formerly called middleware). It runs on the server before each page loads.
 * Its input is the incoming request with its Supabase Auth cookies.
 * It refreshes the visitor's Supabase session when it is about to expire and saves the new cookies,
 * so signed-in users stay signed in. It also protects pages: visitors who are not signed in and
 * try to open /cart or /admin are sent to /login, which brings them back afterwards.
 * The output is either the normal page response (with fresh cookies) or a redirect to /login.
 */

import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { getSupabaseSettings } from "@/lib/supabase/config";

// Pages that need a signed-in user (the admin page also checks for the admin role itself)
const PROTECTED_PATHS = ["/cart", "/admin"];

export async function proxy(request) {
  let response = NextResponse.next({ request });
  const { supabaseUrl, supabaseKey } = getSupabaseSettings();

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        // Pass refreshed cookies on to the page and back to the browser
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers ?? {}).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
  });

  // Confirms the session with Supabase Auth (and refreshes it if needed)
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname, search } = request.nextUrl;
  const needsSignIn = PROTECTED_PATHS.some((path) => pathname === path || pathname.startsWith(path + "/"));

  if (needsSignIn && !user) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "?next=" + encodeURIComponent(pathname + search);
    return NextResponse.redirect(loginUrl);
  }

  return response;
}

export const config = {
  // Run on pages and API routes, but not on static files and pictures
  matcher: ["/((?!_next/static|_next/image|favicon.ico|products/.*\\.svg$|.*\\.(?:png|jpg|jpeg|gif|webp|svg)$).*)"],
};
