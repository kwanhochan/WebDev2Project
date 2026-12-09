/*
 * Author: Zain Ahmed
 * Date: December 8, 2026
 * Description:
 * This REST route changes one user's access level at /api/admin/users/[id].
 * PATCH is for administrators only and takes a body of { "role": "admin" } or { "role": "user" }.
 * An admin cannot change their own role, so the site can never be left without the admin making the change.
 * The database's Row Level Security also refuses role changes from anyone who is not an admin.
 * The output is the updated { id, email, role, createdAt } as JSON, or { error } with a status code.
 */

import { NextResponse } from "next/server";
import { databaseError, isUuid, jsonError, readJson, requireAdmin } from "@/lib/server/api";

export const dynamic = "force-dynamic";

// ---------- PATCH /api/admin/users/[id] (admin) ----------
export async function PATCH(request, { params }) {
  const { supabase, user, response } = await requireAdmin();
  if (response) return response;

  const { id } = await params;
  if (!isUuid(id)) return jsonError(404, "User not found.");
  if (id === user.id) return jsonError(400, "You cannot change your own access level.");

  const body = await readJson(request);
  if (!["user", "admin"].includes(body?.role)) return jsonError(400, 'Role must be "user" or "admin".');

  const { data, error } = await supabase
    .from("profiles")
    .update({ role: body.role })
    .eq("id", id)
    .select("id, email, role, created_at")
    .maybeSingle();
  if (error) return databaseError(error);
  if (!data) return jsonError(404, "User not found.");

  return NextResponse.json({ id: data.id, email: data.email, role: data.role, createdAt: data.created_at });
}
