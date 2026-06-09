"use server";

/**
 * Admin Server Actions
 *
 * Dashboard statistics and user management.
 */
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import type { AdminStats, Profile } from "@/types";

/** Fetch admin dashboard statistics */
export async function getAdminStats(): Promise<AdminStats> {
  await requireAdmin();
  const supabase = await createClient();

  const [usersResult, recordsResult, uploadsResult, recentResult] =
    await Promise.all([
      supabase.from("profiles").select("*", { count: "exact", head: true }),
      supabase
        .from("uploaded_records")
        .select("*", { count: "exact", head: true }),
      supabase
        .from("upload_history")
        .select("*", { count: "exact", head: true }),
      supabase
        .from("upload_history")
        .select("*, profiles(full_name, email)")
        .order("uploaded_at", { ascending: false })
        .limit(5),
    ]);

  return {
    totalUsers: usersResult.count || 0,
    totalRecords: recordsResult.count || 0,
    totalUploads: uploadsResult.count || 0,
    recentUploads: (recentResult.data || []).map((u) => ({
      ...u,
      columns: (u.columns as string[]) || [],
    })),
  };
}

/** Fetch all users for admin user management page */
export async function getUsers(): Promise<Profile[]> {
  await requireAdmin();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data || [];
}

/** Toggle user active status (enable/disable access) */
export async function toggleUserStatus(
  userId: string,
  isActive: boolean
): Promise<{ success: boolean; error?: string }> {
  await requireAdmin();
  const supabase = await createClient();

  const { error } = await supabase
    .from("profiles")
    .update({ is_active: isActive })
    .eq("id", userId);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/admin/users");
  return { success: true };
}
