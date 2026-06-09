"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface SidebarLink {
  href: string;
  label: string;
  icon: string;
}

const adminLinks: SidebarLink[] = [
  { href: "/admin", label: "Dashboard", icon: "📊" },
  { href: "/admin/upload", label: "Upload Data", icon: "📤" },
  { href: "/admin/data", label: "Manage Data", icon: "📋" },
  { href: "/admin/users", label: "Manage Users", icon: "👥" },
];

const userLinks: SidebarLink[] = [
  { href: "/dashboard", label: "Dashboard", icon: "📊" },
  { href: "/profile", label: "Profile", icon: "👤" },
];

interface SidebarProps {
  type: "admin" | "user";
}

export function Sidebar({ type }: SidebarProps) {
  const pathname = usePathname();
  const links = type === "admin" ? adminLinks : userLinks;

  return (
    <aside className="w-64 shrink-0 border-r border-gray-200 bg-white">
      <div className="p-4">
        <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-gray-400">
          {type === "admin" ? "Admin Panel" : "User Panel"}
        </p>
        <nav className="space-y-1">
          {links.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-primary-50 text-primary-700"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                }`}
              >
                <span>{link.icon}</span>
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
