import { requireAuth } from "@/lib/auth";
import { ProfileForm } from "@/components/profile/ProfileForm";

export const metadata = { title: "Profile - Data Portal" };

export default async function ProfilePage() {
  const profile = await requireAuth();

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-gray-900">My Profile</h1>
      <ProfileForm profile={profile} />
    </div>
  );
}
