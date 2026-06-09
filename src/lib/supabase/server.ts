/**
 * Supabase Server Client
 *
 * Used in Server Components, Server Actions, and Route Handlers.
 * Reads the user's session from HTTP cookies on each request.
 *
 * This is how Next.js App Router maintains session persistence:
 * 1. User logs in → Supabase sets auth cookies
 * 2. Each server request reads those cookies
 * 3. Server knows who the user is without client-side JavaScript
 */
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // setAll is called from Server Components where cookies
            // cannot be modified. This is safe to ignore when reading.
          }
        },
      },
    }
  );
}
