import { requireAuth } from "@/lib/auth";
import { getRecords } from "@/actions/data";
import { RecordsView } from "@/components/data/RecordsView";
import { logoutAction } from "@/actions/auth";

export const metadata = { title: "Dashboard - Data Portal" };

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; search?: string }>;
}) {
  const profile = await requireAuth();
  const params = await searchParams;
  const page = Number(params.page) || 1;
  const search = params.search || "";

  const records = await getRecords(page, search);

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome, {profile.full_name}!
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            View uploaded data records below. You have read-only access.
          </p>
        </div>
        <form action={logoutAction}>
          <button type="submit" className="btn-secondary text-sm">
            Logout
          </button>
        </form>
      </div>

      {/* User Info Card */}
      <div className="card mb-6">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-100 text-lg font-bold text-primary-700">
            {profile.full_name.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-medium">{profile.full_name}</p>
            <p className="text-sm text-gray-500">{profile.email}</p>
          </div>
          <span className="ml-auto rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-800">
            {profile.role}
          </span>
        </div>
      </div>

      <h2 className="mb-4 text-lg font-semibold">Uploaded Data</h2>
      <RecordsView initialData={records} />
    </div>
  );
}
