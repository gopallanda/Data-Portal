import Link from "next/link";

/**
 * Verify Email Page
 *
 * Users land here after clicking the verification link in their email.
 * Supabase handles the actual token verification via the URL hash/query params.
 * This page shows a success message and link to login.
 */
export const metadata = { title: "Verify Email - Data Portal" };

export default function VerifyEmailPage() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md text-center">
        <div className="card">
          <div className="mb-4 text-5xl">✅</div>
          <h1 className="text-2xl font-bold text-gray-900">Email Verified!</h1>
          <p className="mt-4 text-gray-600">
            Your email has been successfully verified. You can now log in to
            access the Data Portal and view uploaded data.
          </p>
          <Link href="/login" className="btn-primary mt-6 inline-block">
            Go to Login
          </Link>
        </div>
      </div>
    </div>
  );
}
