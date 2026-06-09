/**
 * Auth Helper Functions
 *
 * Server-side utilities for checking user authentication
 * and role-based access control (RBAC).
 */
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/types";
import { redirect } from "next/navigation";

/**
 * Get the current authenticated user's profile.
 * Returns null if not logged in or profile doesn't exist.
 */
export async function getCurrentProfile(): Promise<Profile | null> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  return profile;
}

/**
 * Require authentication - redirects to login if not authenticated.
 * Use in Server Components and Server Actions for protected pages.
 */
export async function requireAuth(): Promise<Profile> {
  const profile = await getCurrentProfile();

  if (!profile) {
    redirect("/login");
  }

  if (!profile.is_active) {
    redirect("/login?error=account_disabled");
  }

  return profile;
}

/**
 * Require admin role - redirects non-admins to dashboard.
 * Use on all /admin/* pages.
 */
export async function requireAdmin(): Promise<Profile> {
  const profile = await requireAuth();

  if (profile.role !== "admin") {
    redirect("/dashboard");
  }

  return profile;
}
