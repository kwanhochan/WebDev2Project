/*
 * Author: Kwan Ho Chan
 * Date: December 8, 2026
 * Description:
 * This is the Threadline home page.
 * It takes no input of its own.
 * It shows a welcome banner with a link to the shop, a row of category shortcuts
 * that open the catalogue already filtered, and the NewArrivals section.
 * The category list comes from lib/products.js, so it matches the categories used in Firestore.
 * The output is the first page visitors see.
 */

import Image from "next/image";
import Link from "next/link";
import NewArrivals from "@/components/NewArrivals";
import { CATEGORIES } from "@/lib/products";

export default function HomePage() {
  return (
    <>
      {/* Welcome banner */}
      <section className="border-b border-stone-200 bg-[#EDE7DD]">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:py-24 lg:grid-cols-2">
          <div>
            <p className="text-sm font-medium uppercase tracking-widest text-stone-600">Winter 2026 collection</p>
            <h1 className="mt-4 max-w-2xl font-serif text-4xl leading-tight text-stone-900 sm:text-6xl">
              Clothes you can check before you buy.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-stone-700">
              See every size, price and whether it is in stock, then save what you like in your cart.
            </p>
            <Link
              href="/products"
              className="mt-8 inline-block rounded-full bg-stone-900 px-7 py-3.5 font-medium text-white hover:bg-stone-700"
            >
              Shop the collection
            </Link>
          </div>

          {/* Four product pictures, shown on wide screens only */}
          <div className="hidden grid-cols-2 gap-4 lg:grid" aria-hidden="true">
            {["/products/puffer.svg", "/products/hoodie.svg", "/products/sneakers.svg", "/products/beanie.svg"].map((src) => (
              <Image
                key={src}
                src={src}
                alt=""
                width={400}
                height={400}
                unoptimized
                priority
                className="rounded-3xl shadow-sm"
              />
            ))}
          </div>
        </div>
      </section>

      {/* Category shortcuts */}
      <section className="mx-auto max-w-6xl px-4 pt-12">
        <h2 className="font-serif text-3xl text-stone-900">Shop by category</h2>
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {CATEGORIES.map((category) => (
            <li key={category}>
              <Link
                href={"/products?category=" + category}
                className="block rounded-2xl border border-stone-200 bg-white px-4 py-6 text-center font-medium text-stone-800 transition hover:border-stone-900"
              >
                {category}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <NewArrivals />
    </>
  );
}
