"use client";

/*
 * Author: Zain Ahmed
 * Date: December 8, 2026
 * Description:
 * This component shares who is signed in with every page, using Supabase Auth.
 * Its input is the page content (children); any component inside can call useAuth().
 * It listens to Supabase Auth's onAuthStateChange, so signing in or out anywhere updates the whole site,
 * and then asks GET /api/me for the user's access level ("user" or "admin") from the database.
 * signOut() ends the Supabase session, goes to the home page and refreshes it so no private data stays on screen.
 * The output is { user, role, isAdmin, status, signOut }, where status is "loading", "signed-in" or "signed-out".
 */

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { apiRequest } from "@/lib/apiClient";

const AuthContext = createContext(null);

export default function AuthProvider({ children }) {
  const router = useRouter();

  // undefined = not checked yet, null = nobody signed in, otherwise { id, email } from the session
  const [sessionUser, setSessionUser] = useState(undefined);
  // The profile returned by /api/me for the current session user
  const [profile, setProfile] = useState(null);

  // ----- Follow sign-in and sign-out events from Supabase Auth -----
  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      const user = session?.user;
      setSessionUser((previous) => {
        const next = user ? { id: user.id, email: user.email } : null;
        // Keep the same object when nothing changed, so we do not reload the profile
        return previous?.id === next?.id ? previous ?? next : next;
      });
    });
    return () => subscription.unsubscribe();
  }, []);

  // ----- Load the access level whenever a different user signs in -----
  useEffect(() => {
    if (!sessionUser) return;
    let isActive = true;

    apiRequest("/api/me")
      .then((body) => {
        if (isActive) setProfile(body.user ?? { ...sessionUser, role: "user" });
      })
      .catch(() => {
        // If the check fails, treat them as a regular user (never as an admin)
        if (isActive) setProfile({ ...sessionUser, role: "user" });
      });

    return () => {
      isActive = false;
    };
  }, [sessionUser]);

  const signOut = useCallback(async () => {
    await getSupabaseBrowserClient().auth.signOut();
    router.push("/");
    router.refresh();
  }, [router]);

  // ----- Work out what to share -----
  const value = useMemo(() => {
    let status = "loading";
    let user = null;
    if (sessionUser === null) status = "signed-out";
    else if (sessionUser && profile?.id === sessionUser.id) {
      status = "signed-in";
      user = profile;
    }
    return { user, role: user?.role ?? null, isAdmin: user?.role === "admin", status, signOut };
  }, [sessionUser, profile, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth() must be used inside <AuthProvider>.");
  return context;
}
