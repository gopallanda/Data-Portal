"use client";

import { useActionState, useState } from "react";
import { signupFormAction, type AuthFormState } from "@/actions/auth";
import { signupSchema } from "@/lib/validations";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import Link from "next/link";

const initialState: AuthFormState = null;

export function SignupForm() {
  const [state, formAction, pending] = useActionState(signupFormAction, initialState);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    const formData = new FormData(e.currentTarget);
    const data = {
      full_name: String(formData.get("full_name") ?? ""),
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? ""),
      confirmPassword: String(formData.get("confirmPassword") ?? ""),
    };

    const parsed = signupSchema.safeParse(data);
    if (!parsed.success) {
      e.preventDefault();
      const errors: Record<string, string> = {};
      parsed.error.errors.forEach((err) => {
        const field = err.path[0]?.toString();
        if (field && !errors[field]) {
          errors[field] = err.message;
        }
      });
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
  };

  return (
    <form action={formAction} onSubmit={handleSubmit} className="space-y-4">
      {state?.error && <Alert type="error" message={state.error} />}
      {state?.success && <Alert type="success" message={state.message || "Account created!"} />}

      <Input
        label="Full Name"
        name="full_name"
        type="text"
        placeholder="John Doe"
        error={fieldErrors.full_name}
        required
      />

      <Input
        label="Email"
        name="email"
        type="email"
        placeholder="you@example.com"
        error={fieldErrors.email}
        required
      />

      <Input
        label="Password"
        name="password"
        type="password"
        placeholder="Min 8 chars, 1 uppercase, 1 number"
        error={fieldErrors.password}
        required
      />

      <Input
        label="Confirm Password"
        name="confirmPassword"
        type="password"
        placeholder="••••••••"
        error={fieldErrors.confirmPassword}
        required
      />

      <Button type="submit" loading={pending} className="w-full">
        Create Account
      </Button>

      <p className="text-center text-sm text-gray-500">
        Already have an account?{" "}
        <Link href="/login" className="text-primary-600 hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
