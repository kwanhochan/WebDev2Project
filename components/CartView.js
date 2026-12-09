"use client";

/*
 * Author: Zain Ahmed
 * Date: December 8, 2026
 * Description:
 * This component lists the items in the signed-in user's cart.
 * It takes no props; everything comes from useCart(), which talks to the /api/cart routes.
 * Each line shows the picture, name, size and price, a quantity menu (PATCH /api/cart/[id])
 * and a Remove button (DELETE /api/cart/[id]); Empty cart removes everything (DELETE /api/cart).
 * While a change is being saved, that line's controls are disabled so it cannot be sent twice.
 * The output is the cart list with its subtotal, or a friendly message when the cart is empty.
 */

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "./CartProvider";
import { formatPrice } from "@/lib/products";

export default function CartView() {
  const { items, count, subtotal, isLoading, error, updateQuantity, removeItem, clearCart } = useCart();

  // Which line is being saved ("all" for Empty cart), and the last error message
  const [busyId, setBusyId] = useState(null);
  const [actionError, setActionError] = useState("");

  // Run one cart change, showing its error if it fails
  const runChange = async (id, change) => {
    setBusyId(id);
    setActionError("");
    try {
      await change();
    } catch (changeError) {
      setActionError(changeError.message);
    }
    setBusyId(null);
  };

  // ----- Loading -----
  if (isLoading) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-10">
        <h1 className="font-serif text-4xl text-stone-900">Your cart</h1>
        <div className="mt-8 space-y-4">
          {[1, 2].map((number) => (
            <div key={number} className="h-28 animate-pulse rounded-2xl bg-stone-200" />
          ))}
        </div>
      </section>
    );
  }

  // ----- Empty -----
  if (items.length === 0) {
    return (
      <section className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="font-serif text-4xl text-stone-900">Your cart is empty</h1>
        {error && <p className="mt-3 text-red-700">{error}</p>}
        <p className="mt-3 text-stone-600">Find something you like and add it here to keep it for later.</p>
        <Link
          href="/products"
          className="mt-8 inline-block rounded-full bg-stone-900 px-6 py-3 text-sm font-medium text-white hover:bg-stone-700"
        >
          Browse the shop
        </Link>
      </section>
    );
  }

  // ----- The cart -----
  return (
    <section className="mx-auto max-w-4xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-serif text-4xl text-stone-900">Your cart</h1>
        <button
          type="button"
          onClick={() => runChange("all", clearCart)}
          disabled={busyId !== null}
          className="text-sm text-stone-600 underline-offset-4 hover:text-red-700 hover:underline disabled:opacity-50"
        >
          Empty cart
        </button>
      </div>

      {(actionError || error) && (
        <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
          {actionError || error}
        </p>
      )}

      <ul className="mt-6 divide-y divide-stone-200 rounded-3xl border border-stone-200 bg-white">
        {items.map((item) => {
          const limit = Math.min(10, item.product.stock);
          // Keep the current amount in the menu even if stock has since dropped below it
          const options = Array.from({ length: Math.max(limit, item.quantity) }, (_, index) => index + 1);
          const isBusy = busyId === item.id || busyId === "all";

          return (
            <li key={item.id} className={`flex gap-4 p-4 sm:p-5 ${isBusy ? "opacity-60" : ""}`}>
              <Link
                href={"/products/" + item.product.id}
                className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-stone-100"
              >
                <Image src={item.product.imageUrl} alt={item.product.name} fill unoptimized sizes="96px" className="object-cover" />
              </Link>

              <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <Link href={"/products/" + item.product.id} className="font-medium text-stone-900 hover:underline">
                    {item.product.name}
                  </Link>
                  <p className="mt-1 text-sm text-stone-500">
                    Size {item.size} · {formatPrice(item.product.price)} each
                  </p>
                  {item.product.stock === 0 && <p className="mt-1 text-sm font-medium text-red-700">Now sold out</p>}
                  {item.product.stock > 0 && item.quantity > item.product.stock && (
                    <p className="mt-1 text-sm font-medium text-amber-700">Only {item.product.stock} left</p>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <label htmlFor={"quantity-" + item.id} className="sr-only">
                    Quantity for {item.product.name}
                  </label>
                  <select
                    id={"quantity-" + item.id}
                    value={item.quantity}
                    disabled={isBusy || limit === 0}
                    onChange={(event) => runChange(item.id, () => updateQuantity(item.id, Number(event.target.value)))}
                    className="rounded-full border border-stone-300 bg-white px-3 py-1.5 text-sm"
                  >
                    {options.map((number) => (
                      <option key={number} value={number}>
                        {number}
                      </option>
                    ))}
                  </select>
                  <p className="w-20 text-right font-medium text-stone-900">{formatPrice(item.quantity * item.product.price)}</p>
                  <button
                    type="button"
                    onClick={() => runChange(item.id, () => removeItem(item.id))}
                    disabled={isBusy}
                    className="rounded-full px-2 py-1 text-sm text-stone-500 hover:bg-stone-100 hover:text-red-700"
                    aria-label={"Remove " + item.product.name}
                  >
                    Remove
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {/* Totals */}
      <div className="mt-6 flex flex-col items-end gap-1 text-right">
        <p className="text-stone-600">
          {count} {count === 1 ? "item" : "items"}
        </p>
        <p className="text-2xl font-medium text-stone-900">Subtotal {formatPrice(subtotal)}</p>
        <Link href="/products" className="mt-3 text-sm font-medium text-stone-700 underline-offset-4 hover:underline">
          Continue shopping
        </Link>
      </div>
    </section>
  );
}
