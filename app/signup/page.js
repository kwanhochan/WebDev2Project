/*
 * Author: Zain Ahmed
 * Date: December 8, 2026
 * Description:
 * This page answers /signup so the address people expect for creating an account works.
 * It takes no input.
 * Sign-in and sign-up share one form on the /login page, so this page simply redirects there
 * with the "Create account" tab already open.
 * The output is a redirect to /login?mode=signup.
 */

import { redirect } from "next/navigation";

export default function SignupPage() {
  redirect("/login?mode=signup");
}
