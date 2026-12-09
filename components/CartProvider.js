"use client";

/*
 * Author: Zain Ahmed
 * Date: December 8, 2026
 * Description:
 * This component keeps the signed-in user's cart and shares it with every page through useCart().
 * Its input is the page content (children); it reads who is signed in from useAuth().
 * When a user signs in it loads their saved cart with GET /api/cart; addItem, updateQuantity,
 * removeItem and clearCart call POST, PATCH and DELETE on the cart API and keep the server's answer.
 * Because the cart is stored in Supabase, it is the same on every device the user signs in on.
 * The output is { items, count, subtotal, isLoading, error, addItem, updateQuantity, removeItem, clearCart }.
 */

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "./AuthProvider";
import { apiRequest } from "@/lib/apiClient";

const CartContext = createContext(null);

const EMPTY_CART = { items: [], count: 0, subtotal: 0 };

export default function CartProvider({ children }) {
  const { user, status } = useAuth();
  const userId = user?.id ?? null;

  // The last cart the server sent, and whose cart it is
  const [cart, setCart] = useState({ ...EMPTY_CART, ownerId: null });
  const [error, setError] = useState("");

  // ----- Load the cart when a user signs in -----
  useEffect(() => {
    if (!userId) return;
    let isActive = true;

    apiRequest("/api/cart")
      .then((body) => {
        if (isActive) setCart({ ...body, ownerId: userId });
      })
      .catch((loadError) => {
        if (isActive) setError(loadError.message);
      });

    return () => {
      isActive = false;
    };
  }, [userId]);

  // ----- Send one change to the API and keep the updated cart it returns -----
  const changeCart = useCallback(
    async (path, method, body) => {
      if (!userId) throw new Error("Please sign in to use your cart.");
      const updated = await apiRequest(path, method, body);
      setCart({ ...updated, ownerId: userId });
      setError("");
      return updated;
    },
    [userId]
  );

  const addItem = useCallback(
    async (product, size, quantity = 1) => {
      if (status === "loading") throw new Error("Still checking your account. Please try again in a moment.");
      if (!userId) throw new Error("Please sign in to add items to your cart.");
      return changeCart("/api/cart", "POST", { productId: product.id, size, quantity });
    },
    [status, userId, changeCart]
  );

  const updateQuantity = useCallback(
    (itemId, quantity) => changeCart("/api/cart/" + itemId, "PATCH", { quantity }),
    [changeCart]
  );
  const removeItem = useCallback((itemId) => changeCart("/api/cart/" + itemId, "DELETE"), [changeCart]);
  const clearCart = useCallback(() => changeCart("/api/cart", "DELETE"), [changeCart]);

  // ----- Only ever show the signed-in user's own cart -----
  const value = useMemo(() => {
    const current = userId && cart.ownerId === userId ? cart : EMPTY_CART;
    return {
      items: current.items,
      count: current.count,
      subtotal: current.subtotal,
      isLoading: status === "loading" || (Boolean(userId) && cart.ownerId !== userId && !error),
      error: userId ? error : "",
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    };
  }, [cart, userId, status, error, addItem, updateQuantity, removeItem, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart() must be used inside <CartProvider>.");
  return context;
}
