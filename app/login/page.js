/*
 * Author: Zain Ahmed
 * Date: December 8, 2026
 * Description:
 * This page answers /login, where visitors sign in or create an account.
 * Its inputs are optional address values: ?mode=signup opens the "Create account" tab,
 * ?next=/cart says where to go afterwards, and ?error=confirm reports a failed email confirmation link.
 * On the server it first checks with Supabase Auth whether the visitor is already signed in,
 * and if so sends them straight on; otherwise it shows the AuthForm component.
 * The output is the sign-in / sign-up page, or a redirect for users who are already signed in.
 */

import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import { getCurrentUser } from "@/lib/server/api";
import { safeNextPath } from "@/lib/safeNextPath";

export const metadata = {
  title: "Sign in | Threadline",
};

export default async function LoginPage({ searchParams }) {
  const { mode, next, error } = await searchParams;
  const nextPath = safeNextPath(next);

  const { user } = await getCurrentUser();
  if (user) redirect(nextPath);

  return (
    <AuthForm
      initialMode={mode === "signup" ? "signup" : "signin"}
      nextPath={nextPath}
      initialError={error === "confirm" ? "That confirmation link did not work or has expired. Please sign in or sign up again." : ""}
    />
  );
}
