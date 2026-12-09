"use client";

/*
 * Author: Kwan Ho Chan
 * Date: December 8, 2026
 * Description:
 * This component is the navigation bar shown at the top of every page.
 * It takes no props; it reads who is signed in from NextAuth's useSession() and the
 * number of items in the cart from useCart().
 * It shows the Threadline name, links to Home and Shop, an Admin link only when the user's role
 * is "admin", a Cart link with the item count, and Sign in or the user's email with Sign out.
 * On phones the page links wrap onto a second row so nothing scrolls sideways.
 * The output is a sticky header that stays at the top while the page scrolls.
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { useCart } from "./CartProvider";

export default function Navbar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const { count } = useCart();

  const isAdmin = session?.user?.role === "admin";

  // Links shown to everyone, plus Admin for admins only
  const links = [
    { href: "/", label: "Home" },
    { href: "/products", label: "Shop" },
    ...(isAdmin ? [{ href: "/admin", label: "Admin" }] : []),
  ];

  // Highlight the link for the page we are on
  const isCurrent = (href) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-20 border-b border-stone-200 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        {/* Brand */}
        <Link href="/" className="font-serif text-2xl tracking-tight text-stone-900">
          Threadline
        </Link>

        {/* Page links */}
        <ul className="order-3 flex w-full gap-5 text-sm sm:order-none sm:w-auto">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={isCurrent(link.href) ? "page" : undefined}
                className={isCurrent(link.href) ? "font-semibold text-stone-900" : "text-stone-600 hover:text-stone-900"}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Cart and account, pushed to the right */}
        <div className="ml-auto flex items-center gap-3">
          <Link
            href="/cart"
            className="rounded-full px-3 py-2 text-sm text-stone-700 hover:bg-stone-100"
            aria-label={"Cart, " + count + " items"}
          >
            Cart
            {count > 0 && (
              <span className="ml-1.5 inline-flex min-w-5 items-center justify-center rounded-full bg-stone-900 px-1.5 text-xs font-semibold text-white">
                {count}
              </span>
            )}
          </Link>

          {/* Account: nothing while NextAuth is still checking, then Sign in or Sign out */}
          {status === "loading" ? (
            <span className="w-16" aria-hidden="true" />
          ) : session ? (
            <div className="flex min-w-0 items-center gap-2 text-sm">
              <span className="hidden max-w-[12rem] truncate text-stone-600 md:inline" title={session.user?.email ?? ""}>
                {session.user?.email ?? session.user?.name}
              </span>
              {isAdmin && (
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">Admin</span>
              )}
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/" })}
                className="rounded-full border border-stone-300 px-3 py-1.5 text-stone-700 hover:bg-stone-100"
              >
                Sign out
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="rounded-full bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-700"
            >
              Sign in
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
