"use client";

/*
 * Author: Zain Ahmed
 * Date: December 8, 2026
 * Description:
 * This component is the sign-in and sign-up form, using Supabase Auth.
 * Its props are initialMode ("signin" or "signup"), nextPath (where to go afterwards) and initialError.
 * Sign in calls supabase.auth.signInWithPassword(); Create account checks the two passwords match
 * and calls supabase.auth.signUp(), which (through a database trigger) gives the new user the regular "user" role.
 * If the Supabase project asks new users to confirm their email, it shows a "check your email" message instead.
 * The output is the form, its error or success messages, and a move to nextPath once the user is signed in.
 */

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

const MIN_PASSWORD_LENGTH = 6;

export default function AuthForm({ initialMode = "signin", nextPath = "/products", initialError = "" }) {
  const router = useRouter();

  // ----- State: the form -----
  const [mode, setMode] = useState(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState(initialError);
  const [notice, setNotice] = useState("");

  const isSignUp = mode === "signup";

  const switchMode = (newMode) => {
    setMode(newMode);
    setErrorMessage("");
    setNotice("");
  };

  // ----- Submit: sign in or create the account -----
  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage("");
    setNotice("");

    if (isSignUp && password !== confirmPassword) {
      setErrorMessage("The two passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    const supabase = getSupabaseBrowserClient();

    try {
      if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: window.location.origin + "/auth/callback?next=" + encodeURIComponent(nextPath),
          },
        });
        if (error) throw error;

        // No session means Supabase wants the user to confirm their email first
        if (!data.session) {
          setNotice("Account created. Check your email for a confirmation link, then sign in.");
          setMode("signin");
          setPassword("");
          setConfirmPassword("");
          return;
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
      }

      // Signed in: go on, and refresh so server pages see the new session
      router.replace(nextPath);
      router.refresh();
    } catch (error) {
      setErrorMessage(error.message || "Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-center font-serif text-4xl text-stone-900">
        {isSignUp ? "Create your account" : "Welcome back"}
      </h1>
      <p className="mt-3 text-center text-stone-600">
        {isSignUp ? "Save items in your cart and find them on any device." : "Sign in to see your saved cart."}
      </p>

      {/* Sign in / Create account tabs */}
      <div role="tablist" aria-label="Account" className="mt-8 grid grid-cols-2 rounded-full bg-stone-200 p-1 text-sm font-medium">
        {[
          { value: "signin", label: "Sign in" },
          { value: "signup", label: "Create account" },
        ].map((tab) => (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={mode === tab.value}
            onClick={() => switchMode(tab.value)}
            className={`rounded-full py-2 transition ${
              mode === tab.value ? "bg-white text-stone-900 shadow-sm" : "text-stone-600 hover:text-stone-900"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* The form */}
      <form onSubmit={handleSubmit} className="mt-6 space-y-4 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-stone-700">
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mt-1 w-full rounded-xl border border-stone-300 px-4 py-2.5 focus:border-stone-900 focus:outline-none focus:ring-1 focus:ring-stone-900"
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-stone-700">
            Password
          </label>
          <input
            id="password"
            type="password"
            required
            minLength={MIN_PASSWORD_LENGTH}
            autoComplete={isSignUp ? "new-password" : "current-password"}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="mt-1 w-full rounded-xl border border-stone-300 px-4 py-2.5 focus:border-stone-900 focus:outline-none focus:ring-1 focus:ring-stone-900"
          />
          {isSignUp && <p className="mt-1 text-xs text-stone-500">At least {MIN_PASSWORD_LENGTH} characters.</p>}
        </div>

        {isSignUp && (
          <div>
            <label htmlFor="confirm-password" className="block text-sm font-medium text-stone-700">
              Confirm password
            </label>
            <input
              id="confirm-password"
              type="password"
              required
              minLength={MIN_PASSWORD_LENGTH}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              className="mt-1 w-full rounded-xl border border-stone-300 px-4 py-2.5 focus:border-stone-900 focus:outline-none focus:ring-1 focus:ring-stone-900"
            />
          </div>
        )}

        {errorMessage && (
          <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
            {errorMessage}
          </p>
        )}
        {notice && (
          <p role="status" className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            {notice}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-full bg-stone-900 px-6 py-3 font-medium text-white hover:bg-stone-700 disabled:bg-stone-400"
        >
          {isSubmitting ? "Please wait…" : isSignUp ? "Create account" : "Sign in"}
        </button>
      </form>
    </section>
  );
}
