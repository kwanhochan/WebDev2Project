/*
 * Author: Zain Ahmed
 * Date: December 8, 2026
 * Description:
 * This REST route handles the signed-in user's whole cart at /api/cart.
 * GET returns { items, count, subtotal }; POST adds an item from a body such as
 * { "productId": "...", "size": "M", "quantity": 2 }; DELETE empties the cart.
 * POST calls the database's add_to_cart function, which checks the size and stock and merges the
 * item in one atomic step, so many add requests at the same moment never create duplicates.
 * Visitors who are not signed in get 401. The output is the updated cart as JSON, or { error }.
 */

import { NextResponse } from "next/server";
import { databaseError, isUuid, jsonError, readJson, requireUser } from "@/lib/server/api";
import { loadCart } from "@/lib/server/cartData";

export const dynamic = "force-dynamic";

// Load the cart and send it back (used by every method below)
async function sendCart(supabase, status = 200) {
  const { cart, error } = await loadCart(supabase);
  if (error) return databaseError(error);
  return NextResponse.json(cart, { status });
}

// ---------- GET /api/cart ----------
export async function GET() {
  const { supabase, response } = await requireUser();
  if (response) return response;
  return sendCart(supabase);
}

// ---------- POST /api/cart ----------
export async function POST(request) {
  const { supabase, response } = await requireUser();
  if (response) return response;

  const body = await readJson(request);
  const quantity = Number(body?.quantity ?? 1);
  if (!body || !isUuid(body.productId) || typeof body.size !== "string" || !Number.isInteger(quantity)) {
    return jsonError(400, "Send productId, size and quantity.");
  }

  const { error } = await supabase.rpc("add_to_cart", {
    p_product_id: body.productId,
    p_size: body.size,
    p_quantity: quantity,
  });
  if (error) return databaseError(error);

  return sendCart(supabase, 201);
}

// ---------- DELETE /api/cart (empty the cart) ----------
export async function DELETE() {
  const { supabase, user, response } = await requireUser();
  if (response) return response;

  const { error } = await supabase.from("cart_items").delete().eq("user_id", user.id);
  if (error) return databaseError(error);

  return sendCart(supabase);
}
