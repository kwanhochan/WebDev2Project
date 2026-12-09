"use client";

/*
 * Author: Kwan Ho Chan
 * Date: December 8, 2026
 * Description:
 * This component wraps every page in the shared providers the website needs.
 * Its input is the page content (children), passed in by the root layout.
 * AuthProvider (Supabase Auth) lets any component call useAuth() to see who is signed in and their role,
 * and CartProvider lets any component use the signed-in user's cart through useCart().
 * Keeping both here means the layout itself can stay a Server Component.
 * The output is the page content, wrapped so sign-in and cart information reach every page.
 */

import AuthProvider from "./AuthProvider";
import CartProvider from "./CartProvider";

export default function Providers({ children }) {
  return (
    <AuthProvider>
      <CartProvider>{children}</CartProvider>
    </AuthProvider>
  );
}
