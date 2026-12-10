import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export function jsonError(status, message) {
  return NextResponse.json({ error: message }, { status });
}

export function databaseError(error) {
  console.error(error);

  if (error?.code === "42501") {
    return jsonError(403, "Permission denied.");
  }

  if (error?.code === "P0001") {
    return jsonError(400, "Unable to complete the request.");
  }

  return jsonError(500, "Database request failed.");
}

export function isUuid(value) {
  return typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

export async function readJson(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

export async function getCurrentUser() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();

  const user = data?.user ?? null;
  let role = null;

  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    role = profile?.role ?? null;
  }

  return { supabase, user, role, error };
}

export async function requireUser() {
  const { supabase, user, error } = await getCurrentUser();

  if (error || !user) {
    return {
      supabase,
      user: null,
      response: jsonError(401, "Sign in required."),
    };
  }

  return { supabase, user, response: null };
}

export async function requireAdmin() {
  const result = await requireUser();

  if (result.response) return result;

  const { data, error } = await result.supabase
    .from("profiles")
    .select("role")
    .eq("id", result.user.id)
    .single();

  if (error || data?.role !== "admin") {
    return {
      ...result,
      response: jsonError(403, "Admin access required."),
    };
  }

  return result;
}