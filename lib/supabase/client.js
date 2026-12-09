/*
 * Author: Zain Ahmed
 * Date: December 8, 2026
 * Description:
 * This file creates the Supabase client used in the browser (inside "use client" components).
 * It takes no input apart from the settings in lib/supabase/config.js.
 * The client is made once and reused, so every component shares the same signed-in session.
 * It stores the session in cookies, which lets the server-side API routes see who is signed in.
 * The output is getSupabaseBrowserClient(), used for signing up, signing in and signing out.
 */

import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseSettings } from "./config";

let browserClient = null;

export function getSupabaseBrowserClient() {
  if (!browserClient) {
    const { supabaseUrl, supabaseKey } = getSupabaseSettings();
    browserClient = createBrowserClient(supabaseUrl, supabaseKey);
  }
  return browserClient;
}
