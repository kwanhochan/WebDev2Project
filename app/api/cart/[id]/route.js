/*
 * Author: Zain Ahmed
 * Date: December 8, 2026
 * Description:
 * This REST route handles one line of the signed-in user's cart at /api/cart/[id].
 * PATCH changes the quantity from a body such as { "quantity": 3 }, after checking it is between 1
 * and the smaller of 10 and the product's stock. DELETE removes the line.
 * Row Level Security means a user can only ever change their own cart lines;
 * someone else's id simply is not found (404).
 * The output is the whole updated cart as JSON, or { error } with a status code.
 */

import { NextResponse } from "next/server";
import { databaseError, isUuid, jsonError, readJson, requireUser } from "@/lib/server/api";
import { loadCart } from "@/lib/server/cartData";

export const dynamic = "force-dynamic";

const NOT_FOUND = "That item is not in your cart.";

async function sendCart(supabase) {
  const { cart, error } = await loadCart(supabase);
  if (error) return databaseError(error);
  return NextResponse.json(cart);
}

// ---------- PATCH /api/cart/[id] ----------
export async function PATCH(request, { params }) {
  const { supabase, response } = await requireUser();
  if (response) return response;

  const { id } = await params;
  if (!isUuid(id)) return jsonError(404, NOT_FOUND);

  const body = await readJson(request);
  const quantity = Number(body?.quantity);
  if (!Number.isInteger(quantity) || quantity < 1) return jsonError(400, "Quantity must be a whole number of 1 or more.");

  // Look up the line and its product's stock
  const { data: line, error: findError } = await supabase
    .from("cart_items")
    .select("id, product:products (stock)")
    .eq("id", id)
    .maybeSingle();
  if (findError) return databaseError(findError);
  if (!line) return jsonError(404, NOT_FOUND);

  const limit = Math.min(10, line.product?.stock ?? 0);
  if (quantity > limit) return jsonError(400, "You can have at most " + limit + " of this item in your cart.");

  const { error } = await supabase.from("cart_items").update({ quantity }).eq("id", id);
  if (error) return databaseError(error);

  return sendCart(supabase);
}

// ---------- DELETE /api/cart/[id] ----------
export async function DELETE(request, { params }) {
  const { supabase, response } = await requireUser();
  if (response) return response;

  const { id } = await params;
  if (!isUuid(id)) return jsonError(404, NOT_FOUND);

  const { data, error } = await supabase.from("cart_items").delete().eq("id", id).select("id").maybeSingle();
  if (error) return databaseError(error);
  if (!data) return jsonError(404, NOT_FOUND);

  return sendCart(supabase);
}
