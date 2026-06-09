import { getUsers } from "@/actions/admin";
import { UsersTable } from "@/components/admin/UsersTable";

export const metadata = { title: "Manage Users - Data Portal" };

export default async function ManageUsersPage() {
  const users = await getUsers();

  return (
    <div>
      <h1 className="mb-2 text-2xl font-bold text-gray-900">Manage Users</h1>
      <p className="mb-6 text-sm text-gray-500">
        View registered users and manage their access.
      </p>
      <div className="card p-0 overflow-hidden">
        <UsersTable users={users} />
      </div>
    </div>
  );
}
