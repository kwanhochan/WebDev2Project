/*
 * Author: Zain Ahmed
 * Date: December 8, 2026
 * Description:
 * This page answers /admin, the administrator area for managing products and users.
 * It takes no input apart from the visitor's Supabase Auth session.
 * On the server it checks the session and the user's role from the profiles table:
 * visitors are sent to /login, signed-in regular users see an "admins only" message,
 * and only admins get the AdminDashboard component. The API routes check the role again on every change.
 * The output is the admin dashboard, the "admins only" message, or a redirect to sign in.
 */

import Link from "next/link";
import { redirect } from "next/navigation";
import AdminDashboard from "@/components/admin/AdminDashboard";
import { getCurrentUser } from "@/lib/server/api";

export const metadata = {
  title: "Admin | Threadline",
};

export default async function AdminPage() {
  const { user, role } = await getCurrentUser();
  if (!user) redirect("/login?next=/admin");

  // Signed in, but a regular user
  if (role !== "admin") {
    return (
      <section className="mx-auto max-w-lg px-4 py-24 text-center">
        <p className="text-sm font-medium uppercase tracking-widest text-stone-500">403</p>
        <h1 className="mt-3 font-serif text-4xl text-stone-900">Admins only</h1>
        <p className="mt-3 text-stone-600">Your account does not have access to this page.</p>
        <Link
          href="/products"
          className="mt-8 inline-block rounded-full bg-stone-900 px-6 py-3 text-sm font-medium text-white hover:bg-stone-700"
        >
          Back to the shop
        </Link>
      </section>
    );
  }

  return <AdminDashboard currentUserId={user.id} />;
}
