import { getAdminStats } from "@/actions/admin";
import { StatsCard } from "@/components/admin/StatsCard";
import Link from "next/link";

export const metadata = { title: "Admin Dashboard - Data Portal" };

export default async function AdminDashboardPage() {
  const stats = await getAdminStats();

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Admin Dashboard</h1>

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatsCard title="Total Users" value={stats.totalUsers} icon="👥" />
        <StatsCard title="Total Records" value={stats.totalRecords} icon="📋" />
        <StatsCard title="Total Uploads" value={stats.totalUploads} icon="📤" />
      </div>

      <div className="mb-8 flex gap-4">
        <Link href="/admin/upload" className="btn-primary">
          Upload Data
        </Link>
        <Link href="/admin/data" className="btn-secondary">
          Manage Data
        </Link>
        <Link href="/admin/users" className="btn-secondary">
          Manage Users
        </Link>
      </div>

      <div className="card">
        <h2 className="mb-4 text-lg font-semibold">Recent Uploads</h2>
        {stats.recentUploads.length === 0 ? (
          <p className="text-sm text-gray-500">No uploads yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200">
                <tr>
                  <th className="pb-2 font-medium text-gray-600">File Name</th>
                  <th className="pb-2 font-medium text-gray-600">Uploaded By</th>
                  <th className="pb-2 font-medium text-gray-600">Rows</th>
                  <th className="pb-2 font-medium text-gray-600">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {stats.recentUploads.map((upload) => (
                  <tr key={upload.id}>
                    <td className="py-2 font-medium">{upload.file_name}</td>
                    <td className="py-2 text-gray-600">
                      {upload.profiles?.full_name || "Unknown"}
                    </td>
                    <td className="py-2">{upload.total_rows}</td>
                    <td className="py-2 text-gray-500">
                      {new Date(upload.uploaded_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
