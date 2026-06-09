/**
 * Default admin account credentials.
 */
export const ADMIN_USERNAME = "landagopal98@gmail.com";
export const ADMIN_EMAIL = "landagopal98@gmail.com";
export const ADMIN_PASSWORD = "gopal@98";

/** Resolve login input to the admin Supabase email */
export function toAdminEmail(username: string): string {
  const trimmed = username.trim().toLowerCase();
  if (trimmed.includes("@")) return trimmed;
  return ADMIN_EMAIL;
}
