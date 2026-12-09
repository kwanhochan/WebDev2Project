/*
 * Author: Ngor Ruot
 * Description:
 * Retrieves a single product from Supabase
 * using its unique product ID.
 */

import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { formatProduct } from "@/lib/server/productData";

export const dynamic = "force-dynamic";

export async function GET(request, { params }) {
  const { id } = await params;

  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    if (error.code === "22P02") {
      return NextResponse.json(
        { error: "Product not found." },
        { status: 404 }
      );
    }

    console.error(error.message);

    return NextResponse.json(
      { error: "Could not load product." },
      { status: 500 }
    );
  }

  if (!data) {
    return NextResponse.json(
      { error: "Product not found." },
      { status: 404 }
    );
  }

  return NextResponse.json(formatProduct(data));
}