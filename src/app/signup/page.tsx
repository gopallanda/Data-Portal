import { SignupForm } from "@/components/auth/SignupForm";

export const metadata = { title: "Sign Up - Data Portal" };

export default function SignupPage() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-gray-900">Create an account</h1>
          <p className="mt-2 text-sm text-gray-600">
            Sign up to access the Data Portal
          </p>
        </div>

        <div className="card">
          <SignupForm />
        </div>
      </div>
    </div>
  );
}
