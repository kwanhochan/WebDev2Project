/*
 * Author: Zain Ahmed
 * Date: December 8, 2026
 * Description:
 * This REST route lists every user account for the admin page, at /api/admin/users.
 * GET is for administrators only: others get 401 (not signed in) or 403 (signed in, not an admin).
 * It reads the profiles table, which holds each user's email, access level and sign-up date;
 * the database's Row Level Security also only lets admins read other people's profiles.
 * The output is a JSON list of { id, email, role, createdAt }, oldest account first.
 */

import { NextResponse } from "next/server";
import { databaseError, requireAdmin } from "@/lib/server/api";

export const dynamic = "force-dynamic";

// ---------- GET /api/admin/users (admin) ----------
export async function GET() {
  const { supabase, response } = await requireAdmin();
  if (response) return response;

  const { data, error } = await supabase.from("profiles").select("id, email, role, created_at").order("created_at");
  if (error) return databaseError(error);

  return NextResponse.json(
    data.map((profile) => ({ id: profile.id, email: profile.email, role: profile.role, createdAt: profile.created_at }))
  );
}
