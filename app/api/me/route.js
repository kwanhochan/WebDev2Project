/*
 * Author: Zain Ahmed
 * Date: December 8, 2026
 * Description:
 * This REST route tells the browser who is signed in, at /api/me.
 * GET takes no input apart from the session cookie that Supabase Auth set when the user signed in.
 * The server confirms the session with Supabase Auth and reads the user's access level from profiles,
 * so the role shown in the page always comes from the database and cannot be faked in the browser.
 * The output is { user: null } for visitors, or { user: { id, email, role } } for signed-in users.
 */

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/server/api";

export const dynamic = "force-dynamic";

// ---------- GET /api/me ----------
export async function GET() {
  const { user, role } = await getCurrentUser();
  if (!user) return NextResponse.json({ user: null });
  return NextResponse.json({ user: { id: user.id, email: user.email, role } });
}
