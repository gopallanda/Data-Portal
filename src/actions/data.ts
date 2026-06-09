"use server";

import { createClient } from "@/lib/supabase/server";
import { requireAdmin, requireAuth } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import type { PaginatedResult, UploadedRecord } from "@/types";

const PAGE_SIZE = 10;

/** Merge unique column names from all uploads (newest uploads first) */
async function getAllColumns(
  supabase: Awaited<ReturnType<typeof createClient>>
): Promise<string[]> {
  const { data } = await supabase
    .from("upload_history")
    .select("columns")
    .order("uploaded_at", { ascending: false });

  const seen = new Set<string>();
  const columns: string[] = [];

  for (const upload of data || []) {
    const cols = (upload.columns as string[]) || [];
    for (const col of cols) {
      if (col && !seen.has(col)) {
        seen.add(col);
        columns.push(col);
      }
    }
  }

  return columns;
}

export async function getRecords(
  page = 1,
  search = ""
): Promise<PaginatedResult<UploadedRecord>> {
  await requireAuth();
  const supabase = await createClient();

  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  let query = supabase
    .from("uploaded_records")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (search) {
    query = query.ilike("search_text", `%${search}%`);
  }

  const [{ data, count, error }, columns] = await Promise.all([
    query,
    getAllColumns(supabase),
  ]);

  if (error) {
    throw new Error(error.message);
  }

  const records: UploadedRecord[] = (data || []).map((row) => ({
    id: row.id,
    upload_id: row.upload_id,
    row_data: (row.row_data as Record<string, string>) || {},
    created_at: row.created_at,
  }));

  return {
    data: records,
    columns,
    total: count || 0,
    page,
    pageSize: PAGE_SIZE,
    totalPages: Math.ceil((count || 0) / PAGE_SIZE),
  };
}

/** Import rows with any columns — stored as JSON per row */
export async function importRecords(
  headers: string[],
  rows: Record<string, string>[],
  fileName: string
): Promise<{ success: boolean; error?: string; imported?: number }> {
  const profile = await requireAdmin();
  const supabase = await createClient();

  if (headers.length === 0) {
    return { success: false, error: "No columns found in file" };
  }

  if (rows.length === 0) {
    return { success: false, error: "No valid rows to import" };
  }

  // Create upload history entry first (stores column names for this file)
  const { data: upload, error: uploadError } = await supabase
    .from("upload_history")
    .insert({
      file_name: fileName,
      uploaded_by: profile.id,
      total_rows: rows.length,
      columns: headers,
    })
    .select("id")
    .single();

  if (uploadError || !upload) {
    return { success: false, error: uploadError?.message || "Failed to log upload" };
  }

  const { error: insertError } = await supabase.from("uploaded_records").insert(
    rows.map((row) => ({
      upload_id: upload.id,
      row_data: row,
    }))
  );

  if (insertError) {
    return { success: false, error: insertError.message };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/data");
  revalidatePath("/dashboard");

  return { success: true, imported: rows.length };
}

export async function deleteRecord(
  id: string
): Promise<{ success: boolean; error?: string }> {
  await requireAdmin();
  const supabase = await createClient();

  const { error } = await supabase
    .from("uploaded_records")
    .delete()
    .eq("id", id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/admin/data");
  revalidatePath("/dashboard");

  return { success: true };
}

export async function deleteRecords(
  ids: string[]
): Promise<{ success: boolean; error?: string }> {
  await requireAdmin();
  const supabase = await createClient();

  const { error } = await supabase
    .from("uploaded_records")
    .delete()
    .in("id", ids);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/admin/data");
  revalidatePath("/dashboard");

  return { success: true };
}
