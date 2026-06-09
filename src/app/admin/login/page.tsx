import { AdminLoginForm } from "@/components/auth/AdminLoginForm";
import { ensureAdminAccount } from "@/actions/admin-auth";
import Link from "next/link";

export const metadata = { title: "Admin Login - Data Portal" };

export default async function AdminLoginPage() {
  // Create default admin account on first visit if it doesn't exist
  await ensureAdminAccount();

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mb-3 text-4xl">🔐</div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Login</h1>
          <p className="mt-2 text-sm text-gray-600">
            Sign in to upload files, manage data, and control users
          </p>
        </div>

        <div className="card border-primary-100">
          <AdminLoginForm />
        </div>

        <p className="mt-4 text-center text-sm text-gray-500">
          <Link href="/" className="text-primary-600 hover:underline">
            ← Back to Home
          </Link>
        </p>
      </div>
    </div>
  );
}
