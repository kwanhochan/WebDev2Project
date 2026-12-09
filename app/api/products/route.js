/*
 * Author: Ngor Ruot
 * Description:
 * Retrieves products from Supabase.
 * Supports searching by name and filtering by category.
 */

import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { formatProduct } from "@/lib/server/productData";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const supabase = await createSupabaseServerClient();

  const search = request.nextUrl.searchParams.get("search");
  const category = request.nextUrl.searchParams.get("category");

  let query = supabase
    .from("products")
    .select("*")
    .order("release_date", { ascending: false });

  if (search) {
    query = query.ilike("name", `%${search}%`);
  }

  if (category) {
    query = query.eq("category", category);
  }

  const { data, error } = await query;

  if (error) {
    console.error(error.message);

    return NextResponse.json(
      { error: "Could not load products." },
      { status: 500 }
    );
  }

  return NextResponse.json(data.map(formatProduct));
}
