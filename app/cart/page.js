/*
 * Author: Zain Ahmed
 * Date: December 8, 2026
 * Description:
 * This page answers /cart and shows the signed-in user's saved items.
 * It takes no input apart from the visitor's Supabase Auth session.
 * The server checks the session first (proxy.js does the same), and sends visitors who are not
 * signed in to /login, which brings them back here afterwards.
 * Signed-in users see the CartView component, which lists and changes their cart.
 * The output is the cart page, or a redirect to the sign-in page.
 */

import { redirect } from "next/navigation";
import CartView from "@/components/CartView";
import { getCurrentUser } from "@/lib/server/api";

export const metadata = {
  title: "Your cart | Threadline",
};

export default async function CartPage() {
  const { user } = await getCurrentUser();
  if (!user) redirect("/login?next=/cart");

  return <CartView />;
}
