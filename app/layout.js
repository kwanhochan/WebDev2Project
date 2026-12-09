/*
 * Author: Kwan Ho Chan
 * Date: December 8, 2026
 * Description:
 * This is the root layout that wraps every page of the Threadline website.
 * Its input is the page being shown (children).
 * It loads the Tailwind styles and wraps everything in Providers,
 * so every page knows who is signed in (NextAuth) and what is in the cart.
 * It also places the Navbar above every page and the Footer below it.
 * The output is the full HTML page with a consistent header, content area and footer.
 */

import "./globals.css";
import Providers from "@/components/Providers";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata = {
  title: "Threadline | Clothing store",
  description: "Browse clothing, check sizes, prices and availability, and save items in your cart.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col bg-stone-50 text-stone-900 antialiased">
        <Providers>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
