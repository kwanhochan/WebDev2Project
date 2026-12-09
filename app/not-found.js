/*
 * Author: Kwan Ho Chan
 * Date: December 8, 2026
 * Description:
 * This page is shown for any address that does not exist on the website.
 * It takes no input.
 * Next.js shows it automatically instead of a blank error page.
 * It explains that the page was not found and links back to the shop.
 * The output is a friendly "page not found" message.
 */

import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-lg px-4 py-24 text-center">
      <p className="text-sm font-medium uppercase tracking-widest text-stone-500">404</p>
      <h1 className="mt-3 font-serif text-4xl text-stone-900">Page not found</h1>
      <p className="mt-3 text-stone-600">The page you are looking for does not exist.</p>
      <Link
        href="/products"
        className="mt-8 inline-block rounded-full bg-stone-900 px-6 py-3 text-sm font-medium text-white hover:bg-stone-700"
      >
        Back to the shop
      </Link>
    </section>
  );
}
