"use client";

import { useState } from "react";
import { adminLoginAction } from "@/actions/admin-auth";
import { ADMIN_USERNAME } from "@/lib/admin-config";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import Link from "next/link";

export function AdminLoginForm() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const username = formData.get("username") as string;
    const password = formData.get("password") as string;

    const result = await adminLoginAction(username, password);
    if (result?.error) {
      setError(result.error);
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <Alert type="error" message={error} />}

      <Input
        label="Admin Email"
        name="username"
        type="email"
        placeholder={ADMIN_USERNAME}
        defaultValue={ADMIN_USERNAME}
        required
      />

      <Input
        label="Password"
        name="password"
        type="password"
        placeholder="••••••••"
        required
      />

      <Button type="submit" loading={loading} className="w-full">
        Admin Login
      </Button>

      <p className="text-center text-sm text-gray-500">
        Regular user?{" "}
        <Link href="/login" className="text-primary-600 hover:underline">
          User Login
        </Link>
      </p>
    </form>
  );
}
