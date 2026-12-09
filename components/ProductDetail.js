"use client";

/*
 * Author: Kwan Ho Chan
 * Date: December 8, 2026
 * Description:
 * This component shows everything about one product on its own page.
 * Its prop is id, the product's id from the address (/products/abc123).
 * It loads the product with fetchProduct(id), then shows its picture, name, price, availability,
 * category, release date, description and sizes, with a size picker and quantity menu.
 * Add to cart passes the product, size and quantity to addItem() from useCart(), and shows
 * a confirmation or the error message it returns. Products that do not exist show a "not found" message.
 * The output is the product page.
 */

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "./CartProvider";
import { fetchProduct, formatPrice, formatDate, stockStatus } from "@/lib/products";

// Text colour for each availability message
const STOCK_COLOURS = { "sold-out": "text-red-700", low: "text-amber-700", "in-stock": "text-emerald-700" };

export default function ProductDetail({ id }) {
  const { addItem } = useCart();

  // ----- State: the product -----
  const [product, setProduct] = useState(null);
  const [status, setStatus] = useState("loading");

  // ----- State: the shopper's choices -----
  const [size, setSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [message, setMessage] = useState({ text: "", isError: false });

  // ----- Load the product -----
  useEffect(() => {
    let isActive = true;

    fetchProduct(id)
      .then((found) => {
        if (!isActive) return;
        if (!found) {
          setStatus("missing");
          return;
        }
        setProduct(found);
        // A product with only one size (such as "One size") starts with it chosen
        if (found.sizes?.length === 1) setSize(found.sizes[0]);
        setStatus("ready");
      })
      .catch(() => {
        if (isActive) setStatus("error");
      });

    return () => {
      isActive = false;
    };
  }, [id]);

  // ----- Add to cart -----
  const handleAdd = async () => {
    if (!size) {
      setMessage({ text: "Choose a size first.", isError: true });
      return;
    }
    setIsAdding(true);
    setMessage({ text: "", isError: false });
    try {
      await addItem(product, size, quantity);
      setMessage({ text: "Added to your cart.", isError: false });
    } catch (error) {
      setMessage({ text: error.message || "Could not add to your cart.", isError: true });
    }
    setIsAdding(false);
  };

  // ----- Loading, missing and error states -----
  if (status === "loading") {
    return (
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 md:grid-cols-2">
        <div className="aspect-square animate-pulse rounded-3xl bg-stone-200" />
        <div className="space-y-4">
          <div className="h-8 w-2/3 animate-pulse rounded bg-stone-200" />
          <div className="h-6 w-1/4 animate-pulse rounded bg-stone-200" />
        </div>
      </div>
    );
  }

  if (status !== "ready") {
    return (
      <section className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="text-2xl font-semibold text-stone-900">
          {status === "missing" ? "Product not found" : "Something went wrong"}
        </h1>
        <p className="mt-3 text-stone-600">
          {status === "missing"
            ? "This product may have been removed from the shop."
            : "The product could not be loaded. Please try again."}
        </p>
        <Link href="/products" className="mt-6 inline-block font-medium text-stone-900 underline">
          Back to the shop
        </Link>
      </section>
    );
  }

  // ----- Values for the page -----
  const availability = stockStatus(product.stock);
  const isSoldOut = product.stock === 0;
  const maxQuantity = Math.max(1, Math.min(10, product.stock));

  // ----- The product -----
  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <nav className="text-sm text-stone-500">
        <Link href="/products" className="hover:text-stone-900">Shop</Link>
        {" / "}
        <Link href={"/products?category=" + product.category} className="hover:text-stone-900">
          {product.category}
        </Link>
      </nav>

      <div className="mt-6 grid gap-10 md:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-3xl bg-stone-100">
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            unoptimized
            priority
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
        </div>

        <div>
          <h1 className="font-serif text-4xl text-stone-900">{product.name}</h1>
          <p className="mt-3 text-2xl text-stone-800">{formatPrice(product.price)}</p>
          <p className={`mt-2 text-sm font-medium ${STOCK_COLOURS[availability.tone]}`}>{availability.text}</p>

          {product.description && <p className="mt-6 leading-relaxed text-stone-700">{product.description}</p>}

          <dl className="mt-6 grid grid-cols-2 gap-4 border-y border-stone-200 py-4 text-sm">
            <div>
              <dt className="text-stone-500">Category</dt>
              <dd className="mt-0.5 font-medium text-stone-900">{product.category}</dd>
            </div>
            <div>
              <dt className="text-stone-500">Released</dt>
              <dd className="mt-0.5 font-medium text-stone-900">{formatDate(product.releaseDate)}</dd>
            </div>
          </dl>

          {/* Size buttons */}
          <fieldset className="mt-6">
            <legend className="text-sm font-medium text-stone-700">Size</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {product.sizes.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setSize(option)}
                  aria-pressed={size === option}
                  disabled={isSoldOut}
                  className={`min-w-12 rounded-lg border px-3 py-2 text-sm font-medium transition ${
                    size === option
                      ? "border-stone-900 bg-stone-900 text-white"
                      : "border-stone-300 text-stone-800 hover:border-stone-900"
                  } disabled:opacity-40`}
                >
                  {option}
                </button>
              ))}
            </div>
          </fieldset>

          {/* Quantity and Add to cart */}
          {isSoldOut ? (
            <button type="button" disabled className="mt-6 w-full rounded-full bg-stone-200 px-6 py-3 font-medium text-stone-500">
              Sold out
            </button>
          ) : (
            <div className="mt-6 flex gap-3">
              <label htmlFor="quantity" className="sr-only">
                Quantity
              </label>
              <select
                id="quantity"
                value={quantity}
                onChange={(event) => setQuantity(Number(event.target.value))}
                className="rounded-full border border-stone-300 px-4 py-3 text-stone-900"
              >
                {Array.from({ length: maxQuantity }, (_, index) => index + 1).map((number) => (
                  <option key={number} value={number}>
                    {number}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleAdd}
                disabled={isAdding}
                className="flex-1 rounded-full bg-stone-900 px-6 py-3 font-medium text-white hover:bg-stone-700 disabled:bg-stone-400"
              >
                {isAdding ? "Adding…" : "Add to cart"}
              </button>
            </div>
          )}

          {/* Result message */}
          {message.text && (
            <p role="status" className={`mt-4 text-sm ${message.isError ? "text-red-700" : "text-emerald-700"}`}>
              {message.text}{" "}
              {!message.isError && (
                <Link href="/cart" className="font-medium underline">
                  View cart
                </Link>
              )}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
