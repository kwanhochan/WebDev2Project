/*
 * Author: Zain Ahmed
 * Date: December 8, 2026
 * Description:
 * This file creates a Supabase client for server code: API routes and Server Component pages.
 * Its input is the request's cookies, which hold the visitor's Supabase Auth session.
 * A new client is made for every request, so each request acts as its own user and requests
 * from different shoppers never share a session, even when they arrive at the same time.
 * Because the client acts as the visitor, the database's Row Level Security rules apply to every query.
 * The output is createSupabaseServerClient(), an async function returning that client.
 */

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabaseSettings } from "./config";

export async function createSupabaseServerClient() {
  const cookieStore = await cookies();
  const { supabaseUrl, supabaseKey } = getSupabaseSettings();

  return createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Server Components cannot set cookies; proxy.js refreshes the session instead
        }
      },
    },
  });
}
