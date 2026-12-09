/*
 * Author: Zain Ahmed
 * Date: December 8, 2026
 * Description:
 * This file reads the Supabase connection settings that every Supabase client in the app needs.
 * Its inputs are two environment variables from .env.local: NEXT_PUBLIC_SUPABASE_URL and the
 * project's public key (NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, or the older NEXT_PUBLIC_SUPABASE_ANON_KEY).
 * The public key is safe in the browser because Row Level Security in the database decides what it can do.
 * If either setting is missing it throws an error that says exactly what to add, instead of failing later.
 * The output is the supabaseUrl and supabaseKey values used by the browser and server clients.
 */

export function getSupabaseSettings() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error(
      "Supabase is not set up. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local (see README.md)."
    );
  }

  return { supabaseUrl, supabaseKey };
}
