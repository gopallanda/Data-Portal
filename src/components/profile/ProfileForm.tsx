"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  profileSchema,
  updatePasswordSchema,
  type ProfileFormData,
  type UpdatePasswordFormData,
} from "@/lib/validations";
import { updateProfileAction, updatePasswordAction } from "@/actions/auth";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import type { Profile } from "@/types";

interface ProfileFormProps {
  profile: Profile;
}

export function ProfileForm({ profile }: ProfileFormProps) {
  const [profileMsg, setProfileMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [passwordMsg, setPasswordMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  const profileForm = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: { full_name: profile.full_name },
  });

  const passwordForm = useForm<UpdatePasswordFormData>({
    resolver: zodResolver(updatePasswordSchema),
  });

  const onProfileSubmit = async (data: ProfileFormData) => {
    setProfileLoading(true);
    setProfileMsg(null);
    const result = await updateProfileAction(data);
    if (result?.error) {
      setProfileMsg({ type: "error", text: result.error });
    } else {
      setProfileMsg({ type: "success", text: result?.message || "Updated!" });
    }
    setProfileLoading(false);
  };

  const onPasswordSubmit = async (data: UpdatePasswordFormData) => {
    setPasswordLoading(true);
    setPasswordMsg(null);
    const result = await updatePasswordAction(data.currentPassword, data.newPassword);
    if (result?.error) {
      setPasswordMsg({ type: "error", text: result.error });
    } else {
      setPasswordMsg({ type: "success", text: result?.message || "Updated!" });
      passwordForm.reset();
    }
    setPasswordLoading(false);
  };

  return (
    <div className="space-y-8">
      {/* Profile Info */}
      <div className="card">
        <h2 className="mb-4 text-lg font-semibold">Profile Information</h2>
        <div className="mb-4 space-y-2 text-sm text-gray-600">
          <p><strong>Email:</strong> {profile.email}</p>
          <p><strong>Role:</strong> {profile.role}</p>
          <p><strong>Member since:</strong> {new Date(profile.created_at).toLocaleDateString()}</p>
        </div>

        <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="space-y-4">
          {profileMsg && <Alert type={profileMsg.type} message={profileMsg.text} />}
          <Input
            label="Full Name"
            error={profileForm.formState.errors.full_name?.message}
            {...profileForm.register("full_name")}
          />
          <Button type="submit" loading={profileLoading}>
            Update Profile
          </Button>
        </form>
      </div>

      {/* Change Password */}
      <div className="card">
        <h2 className="mb-4 text-lg font-semibold">Change Password</h2>
        <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="space-y-4">
          {passwordMsg && <Alert type={passwordMsg.type} message={passwordMsg.text} />}
          <Input
            label="Current Password"
            type="password"
            error={passwordForm.formState.errors.currentPassword?.message}
            {...passwordForm.register("currentPassword")}
          />
          <Input
            label="New Password"
            type="password"
            error={passwordForm.formState.errors.newPassword?.message}
            {...passwordForm.register("newPassword")}
          />
          <Input
            label="Confirm New Password"
            type="password"
            error={passwordForm.formState.errors.confirmPassword?.message}
            {...passwordForm.register("confirmPassword")}
          />
          <Button type="submit" loading={passwordLoading}>
            Update Password
          </Button>
        </form>
      </div>
    </div>
  );
}
