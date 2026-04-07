"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { LayoutDashboard, GitBranch, Users, Send } from "lucide-react";

const navItems = [
  {
    title: "Overview",
    href: "overview",
    icon: LayoutDashboard,
  },
  {
    title: "Prospection",
    href: "prospection",
    icon: Send,
  },
  {
    title: "Workflows",
    href: "workflows",
    icon: GitBranch,
  },
  {
    title: "Users",
    href: "settings/users",
    icon: Users,
    section: "Settings",
  },
];

interface SidebarNavProps {
  tenantSlug: string;
  onNavigate?: () => void;
}

export function SidebarNav({ tenantSlug, onNavigate }: SidebarNavProps) {
  const pathname = usePathname();
  const basePath = `/app/${tenantSlug}`;

  let lastSection: string | undefined;

  return (
    <nav className="flex flex-col gap-1 px-3 py-2">
      {navItems.map((item) => {
        const fullHref = `${basePath}/${item.href}`;
        const isActive =
          pathname === fullHref || pathname.startsWith(`${fullHref}/`);

        const showSection =
          item.section && item.section !== lastSection;
        if (item.section) lastSection = item.section;

        return (
          <div key={item.href}>
            {showSection && (
              <p className="px-3 pt-4 pb-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                {item.section}
              </p>
            )}
            <Link
              href={fullHref}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              {item.title}
            </Link>
          </div>
        );
      })}
    </nav>
  );
}
