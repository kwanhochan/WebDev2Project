/*
 * Author: Zain Ahmed
 * Date: December 8, 2026
 * Description:
 * This file loads a signed-in user's cart for the cart API routes.
 * Its input is the per-request Supabase client, which acts as that user.
 * It reads the user's cart rows together with each product's name, price, picture and stock in one query;
 * Row Level Security makes sure only the user's own rows come back.
 * It also adds up the item count and the subtotal so every cart answer has the same shape.
 * The output is { items, count, subtotal } or { error } if the database query failed.
 */

const CART_COLUMNS =
  "id, size, quantity, created_at, product:products (id, name, category, price, stock, image_url)";

export async function loadCart(supabase) {
  const { data, error } = await supabase.from("cart_items").select(CART_COLUMNS).order("created_at");
  if (error) return { error };

  const items = data
    .filter((row) => row.product) // skip anything whose product was just deleted
    .map((row) => ({
      id: row.id,
      size: row.size,
      quantity: row.quantity,
      product: {
        id: row.product.id,
        name: row.product.name,
        category: row.product.category,
        price: Number(row.product.price),
        stock: row.product.stock,
        imageUrl: row.product.image_url,
      },
    }));

  const count = items.reduce((total, item) => total + item.quantity, 0);
  const subtotal = items.reduce((total, item) => total + item.quantity * item.product.price, 0);

  return { cart: { items, count, subtotal: Math.round(subtotal * 100) / 100 } };
}
