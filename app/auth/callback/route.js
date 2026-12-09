/*
 * Author: Zain Ahmed
 * Date: December 8, 2026
 * Description:
 * This route finishes sign-up when a new user clicks the confirmation link in their email.
 * Its inputs are the one-time ?code= that Supabase Auth adds to the link, and an optional ?next= page.
 * It trades the code for a signed-in session (saved in cookies) using the server Supabase client.
 * The ?next= value is only followed if it is a page on this site, so the link cannot send users elsewhere.
 * The output is a redirect: to the chosen page when it worked, or to /login with a message when it did not.
 */

import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { safeNextPath } from "@/lib/safeNextPath";

export async function GET(request) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const next = safeNextPath(searchParams.get("next"));

  if (code) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(origin + next);
  }

  return NextResponse.redirect(origin + "/login?error=confirm");
}
