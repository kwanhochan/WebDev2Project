"use client";

/*
 * Author: Kwan Ho Chan
 * Date: December 8, 2026
 * Description:
 * This component wraps every page in the shared providers the website needs.
 * Its input is the page content (children), passed in by the root layout.
 * SessionProvider (from NextAuth) lets any component call useSession() to see who is signed in,
 * and CartProvider (built by the auth and cart part of the project) lets any component use the cart.
 * Keeping both here means the layout itself can stay a Server Component.
 * The output is the page content, wrapped so sign-in and cart information reach every page.
 */

import { SessionProvider } from "next-auth/react";
import CartProvider from "./CartProvider";

export default function Providers({ children }) {
  return (
    <SessionProvider>
      <CartProvider>{children}</CartProvider>
    </SessionProvider>
  );
}
