/*
 * Author: Kwan Ho Chan
 * Date: December 8, 2026
 * Description:
 * This component is the footer shown at the bottom of every page.
 * It takes no props.
 * It shows the store name, a short description, quick links and contact details.
 * The columns sit side by side on wide screens and stack on phones.
 * The output is a simple footer that matches the rest of the website.
 */

import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-stone-200 bg-white">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-10 text-sm sm:grid-cols-3">
        {/* About */}
        <div>
          <p className="font-serif text-xl text-stone-900">Threadline</p>
          <p className="mt-2 text-stone-600">Everyday clothing, with sizes and availability you can check before you buy.</p>
        </div>

        {/* Quick links */}
        <div>
          <p className="font-medium text-stone-900">Shop</p>
          <ul className="mt-2 space-y-1 text-stone-600">
            <li><Link href="/products" className="hover:text-stone-900">All products</Link></li>
            <li><Link href="/products?category=Outerwear" className="hover:text-stone-900">Outerwear</Link></li>
            <li><Link href="/cart" className="hover:text-stone-900">Your cart</Link></li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <p className="font-medium text-stone-900">Contact</p>
          <ul className="mt-2 space-y-1 text-stone-600">
            <li>Calgary, Alberta</li>
            <li>hello@threadline.example</li>
          </ul>
        </div>
      </div>
      <p className="border-t border-stone-100 py-4 text-center text-xs text-stone-500">
        © 2026 Threadline · Team Triple Stack · CPRG 306
      </p>
    </footer>
  );
}
