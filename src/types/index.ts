/**
 * Shared TypeScript types for the Data Portal application.
 */

export type UserRole = "admin" | "user";

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
}

/** Flexible record — row_data holds whatever columns were in the CSV */
export interface UploadedRecord {
  id: string;
  upload_id: string | null;
  row_data: Record<string, string>;
  created_at: string;
}

export interface UploadHistory {
  id: string;
  file_name: string;
  uploaded_by: string;
  total_rows: number;
  columns: string[];
  uploaded_at: string;
  profiles?: Pick<Profile, "full_name" | "email">;
}

export interface PaginatedResult<T> {
  data: T[];
  columns: string[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface AdminStats {
  totalUsers: number;
  totalRecords: number;
  totalUploads: number;
  recentUploads: UploadHistory[];
}
