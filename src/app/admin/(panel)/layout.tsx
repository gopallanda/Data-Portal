import { Sidebar } from "@/components/layout/Sidebar";
import { requireAdmin } from "@/lib/auth";

export default async function AdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      <Sidebar type="admin" />
      <div className="flex-1 p-6 lg:p-8">{children}</div>
    </div>
  );
}
