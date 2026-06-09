import { Sidebar } from "@/components/layout/Sidebar";
import { requireAuth } from "@/lib/auth";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAuth();

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      <Sidebar type="user" />
      <div className="flex-1 p-6 lg:p-8">{children}</div>
    </div>
  );
}
