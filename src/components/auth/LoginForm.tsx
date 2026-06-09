"use client";

import { useActionState, useState } from "react";
import { loginFormAction, type AuthFormState } from "@/actions/auth";
import { loginSchema } from "@/lib/validations";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import Link from "next/link";

const initialState: AuthFormState = null;

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginFormAction, initialState);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    const formData = new FormData(e.currentTarget);
    const data = {
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? ""),
    };

    const parsed = loginSchema.safeParse(data);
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
        placeholder="••••••••"
        error={fieldErrors.password}
        required
      />

      <div className="flex items-center justify-between">
        <Link href="/forgot-password" className="text-sm text-primary-600 hover:underline">
          Forgot password?
        </Link>
      </div>

      <Button type="submit" loading={pending} className="w-full">
        Sign In
      </Button>
    </form>
  );
}
