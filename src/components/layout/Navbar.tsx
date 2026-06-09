import Link from "next/link";
import { getCurrentProfile } from "@/lib/auth";
import { logoutAction } from "@/actions/auth";

/**
 * Navbar - Server Component
 * Shows different navigation links based on user role and auth state.
 */
export async function Navbar() {
  const profile = await getCurrentProfile();

  return (
    <nav className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="text-xl font-bold text-primary-600">
          Data Portal
        </Link>

        <div className="flex items-center gap-4">
          {profile ? (
            <>
              {profile.role === "admin" ? (
                <Link href="/admin" className="text-sm text-gray-600 hover:text-primary-600">
                  Admin
                </Link>
              ) : (
                <Link href="/dashboard" className="text-sm text-gray-600 hover:text-primary-600">
                  Dashboard
                </Link>
              )}
              <Link href="/profile" className="text-sm text-gray-600 hover:text-primary-600">
                Profile
              </Link>
              <span className="text-sm text-gray-500">{profile.full_name}</span>
              <form action={logoutAction}>
                <button type="submit" className="btn-secondary text-xs">
                  Logout
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/admin/login" className="btn-secondary border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 text-sm">
                Admin Login
              </Link>
              <Link href="/login" className="btn-secondary text-sm">
                Login
              </Link>
              <Link href="/signup" className="btn-primary text-sm">
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
