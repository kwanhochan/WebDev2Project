"use client";

/*
 * Author: Kwan Ho Chan
 * Date: December 8, 2026
 * Description:
 * This component shows the newest products on the home page.
 * It takes no props; when it appears, it loads the products with fetchProducts()
 * and keeps the four with the latest release dates.
 * While it waits it shows grey placeholder cards, and if the request fails it shows a message.
 * The products are laid out with the ProductGrid component.
 * The output is the "New arrivals" section of the home page.
 */

import { useEffect, useState } from "react";
import Link from "next/link";
import ProductGrid from "./ProductGrid";
import { fetchProducts } from "@/lib/products";

export default function NewArrivals() {
  const [products, setProducts] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  // ----- Load the products once, then keep the four newest -----
  useEffect(() => {
    let isActive = true;

    fetchProducts()
      .then((list) => {
        if (!isActive) return;
        const newest = [...list].sort((a, b) => String(b.releaseDate).localeCompare(String(a.releaseDate)));
        setProducts(newest.slice(0, 4));
      })
      .catch((error) => {
        if (isActive) setErrorMessage(error.message);
      });

    // Ignore the answer if the visitor has already left the page
    return () => {
      isActive = false;
    };
  }, []);

  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <div className="flex items-end justify-between gap-4">
        <h2 className="font-serif text-3xl text-stone-900">New arrivals</h2>
        <Link href="/products" className="text-sm font-medium text-stone-700 underline-offset-4 hover:underline">
          See everything
        </Link>
      </div>

      <div className="mt-6">
        {errorMessage && <p className="text-red-700">{errorMessage}</p>}

        {/* Grey placeholders while loading */}
        {!errorMessage && products === null && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {[1, 2, 3, 4].map((number) => (
              <div key={number} className="aspect-[3/4] animate-pulse rounded-2xl bg-stone-200" />
            ))}
          </div>
        )}

        {products && <ProductGrid products={products} emptyMessage="New products are coming soon." />}
      </div>
    </section>
  );
}
