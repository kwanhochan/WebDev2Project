/*
 * Author: Kwan Ho Chan
 * Date: December 8, 2026
 * Description:
 * This component shows one product as a card in a grid.
 * Its prop is product: id, name, category, price, stock, releaseDate and imageUrl.
 * It works out whether the product is sold out, low in stock or new this month,
 * and shows one small badge for the most important of these.
 * The whole card is a link to that product's own page.
 * The output is a clickable product card.
 */

import Image from "next/image";
import Link from "next/link";
import { formatPrice, isNew } from "@/lib/products";

export default function ProductCard({ product }) {
  // Pick at most one badge, most important first
  let badge = null;
  if (product.stock === 0) badge = { text: "Sold out", classes: "bg-stone-900 text-white" };
  else if (product.stock < 10) badge = { text: "Only " + product.stock + " left", classes: "bg-amber-100 text-amber-800" };
  else if (isNew(product.releaseDate)) badge = { text: "New", classes: "bg-emerald-100 text-emerald-800" };

  return (
    <Link
      href={"/products/" + encodeURIComponent(product.id)}
      className="group block overflow-hidden rounded-2xl border border-stone-200 bg-white transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative aspect-square bg-stone-100">
        <Image
          src={product.imageUrl}
          alt={product.name}
          fill
          unoptimized
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
          className={`object-cover transition group-hover:scale-[1.02] ${product.stock === 0 ? "opacity-60" : ""}`}
        />
        {badge && (
          <span className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold ${badge.classes}`}>
            {badge.text}
          </span>
        )}
      </div>
      <div className="p-4">
        <p className="text-xs uppercase tracking-wide text-stone-500">{product.category}</p>
        <h3 className="mt-1 font-medium text-stone-900">{product.name}</h3>
        <p className="mt-1 text-stone-700">{formatPrice(product.price)}</p>
      </div>
    </Link>
  );
}
