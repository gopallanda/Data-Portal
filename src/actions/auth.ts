"use server";

/**
 * Authentication Server Actions
 *
 * Server Actions run on the server, keeping Supabase credentials safe.
 * They handle signup, login, logout, and password reset flows.
 */
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import {
  loginSchema,
  signupSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  profileSchema,
  type ForgotPasswordFormData,
  type ResetPasswordFormData,
  type ProfileFormData,
} from "@/lib/validations";
import { revalidatePath } from "next/cache";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export type AuthFormState = {
  error?: string;
  success?: boolean;
  message?: string;
} | null;

function formDataToSignupData(formData: FormData) {
  return {
    full_name: String(formData.get("full_name") ?? ""),
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
    confirmPassword: String(formData.get("confirmPassword") ?? ""),
  };
}

/** Signup via form action (useActionState) — avoids [object Event] runtime errors */
export async function signupFormAction(
  _prevState: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const parsed = signupSchema.safeParse(formDataToSignupData(formData));
  if (!parsed.success) {
    return { error: parsed.error.errors[0].message };
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        full_name: parsed.data.full_name,
        role: "user",
      },
      emailRedirectTo: `${siteUrl}/verify-email`,
    },
  });

  if (error) {
    if (error.message.includes("Database error")) {
      return {
        error:
          "Database setup incomplete. Run supabase/setup.sql in Supabase SQL Editor first.",
      };
    }
    if (error.message.includes("already registered")) {
      return { error: "This email is already registered. Try logging in." };
    }
    return { error: error.message };
  }

  return {
    success: true,
    message: "Account created! Please check your email to verify your account.",
  };
}

/** Login via form action (useActionState) */
export async function loginFormAction(
  _prevState: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const parsed = loginSchema.safeParse({
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  });

  if (!parsed.success) {
    return { error: parsed.error.errors[0].message };
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    if (error.message.includes("Email not confirmed")) {
      return { error: "Please verify your email before logging in." };
    }
    return { error: "Invalid email or password." };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, is_active")
      .eq("id", user.id)
      .single();

    if (profile && !profile.is_active) {
      await supabase.auth.signOut();
      return { error: "Your account has been disabled. Contact an administrator." };
    }

    if (profile?.role === "admin") {
      redirect("/admin");
    }
  }

  redirect("/dashboard");
}

export async function logoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export async function forgotPasswordAction(data: ForgotPasswordFormData) {
  const parsed = forgotPasswordSchema.safeParse(data);
  if (!parsed.success) {
    return { error: parsed.error.errors[0].message };
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.resetPasswordForEmail(
    parsed.data.email,
    { redirectTo: `${siteUrl}/reset-password` }
  );

  if (error) {
    return { error: error.message };
  }

  return {
    success: true,
    message: "Password reset email sent. Check your inbox.",
  };
}

export async function resetPasswordAction(data: ResetPasswordFormData) {
  const parsed = resetPasswordSchema.safeParse(data);
  if (!parsed.success) {
    return { error: parsed.error.errors[0].message };
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });

  if (error) {
    return { error: error.message };
  }

  redirect("/login?message=password_reset_success");
}

export async function updateProfileAction(data: ProfileFormData) {
  const parsed = profileSchema.safeParse(data);
  if (!parsed.success) {
    return { error: parsed.error.errors[0].message };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  const { error } = await supabase
    .from("profiles")
    .update({ full_name: parsed.data.full_name })
    .eq("id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/profile");
  return { success: true, message: "Profile updated successfully." };
}

export async function updatePasswordAction(
  currentPassword: string,
  newPassword: string
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email) {
    return { error: "Not authenticated" };
  }

  // Verify current password by attempting sign-in
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email: user.email,
    password: currentPassword,
  });

  if (signInError) {
    return { error: "Current password is incorrect." };
  }

  const { error } = await supabase.auth.updateUser({
    password: newPassword,
  });

  if (error) {
    return { error: error.message };
  }

  return { success: true, message: "Password updated successfully." };
}
