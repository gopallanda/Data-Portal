"use server";

/**
 * Admin authentication and account seeding.
 * Creates the default admin account on first use if it does not exist.
 */
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import {
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  toAdminEmail,
} from "@/lib/admin-config";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

/**
 * Ensure the default admin account exists in Supabase Auth.
 * Called when the admin login page loads.
 */
export async function ensureAdminAccount(): Promise<{
  ok: boolean;
  message?: string;
}> {
  const supabase = await createClient();

  const { error } = await supabase.auth.signUp({
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
    options: {
      data: {
        full_name: "Admin",
        role: "admin",
      },
      emailRedirectTo: `${siteUrl}/verify-email`,
    },
  });

  if (!error) {
    return { ok: true, message: "Admin account created." };
  }

  // Account already exists — ensure admin role is set
  if (
    error.message.includes("already registered") ||
    error.message.includes("already been registered")
  ) {
    await promoteDefaultAdminRole(supabase);
    return { ok: true, message: "Admin account already exists." };
  }

  return { ok: false, message: error.message };
}

/** Promote the default admin email to admin role if account already exists */
async function promoteDefaultAdminRole(
  supabase: Awaited<ReturnType<typeof createClient>>
) {
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
  });

  if (signInError) return;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return;

  await supabase
    .from("profiles")
    .update({ role: "admin", full_name: "Admin" })
    .eq("id", user.id);

  await supabase.auth.signOut();
}

/** Admin login — only users with role 'admin' can proceed */
export async function adminLoginAction(username: string, password: string) {
  if (!username.trim() || !password) {
    return { error: "Admin ID and password are required." };
  }

  const supabase = await createClient();
  const email = toAdminEmail(username);

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    if (error.message.includes("Email not confirmed")) {
      return {
        error:
          "Please verify the admin email first, or disable email confirmation in Supabase for development.",
      };
    }
    return { error: "Invalid admin ID or password." };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Login failed. Please try again." };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, is_active")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "admin") {
    // Auto-promote the default admin email (fixes accounts created before role was set)
    if (email === ADMIN_EMAIL.toLowerCase()) {
      const { error: updateError } = await supabase
        .from("profiles")
        .update({ role: "admin", full_name: "Admin" })
        .eq("id", user.id);

      if (!updateError) {
        redirect("/admin");
      }
    }

    await supabase.auth.signOut();
    return { error: "This account does not have admin access." };
  }

  if (!profile.is_active) {
    await supabase.auth.signOut();
    return { error: "Admin account is disabled." };
  }

  redirect("/admin");
}
