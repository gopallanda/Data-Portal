/**
 * Supabase Browser Client
 *
 * Used in Client Components (components with "use client").
 * Reads auth session from browser cookies automatically.
 *
 * Why a separate client?
 * - Browser needs a lightweight client for real-time auth state
 * - Server uses a different client that reads cookies from requests
 */
import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
