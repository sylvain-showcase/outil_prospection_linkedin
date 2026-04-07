import { redirect, notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getTenantBySlug, getTenantsByUserId } from "@/lib/data/tenants";
import { SidebarNav } from "@/components/dashboard/sidebar-nav";
import { TenantSwitcher } from "@/components/dashboard/tenant-switcher";
import { MobileSidebar } from "@/components/dashboard/mobile-sidebar";
import { SignOutButton } from "@/components/dashboard/sign-out-button";
import { Separator } from "@/components/ui/separator";

interface TenantLayoutProps {
  children: React.ReactNode;
  params: Promise<{ tenantSlug: string }>;
}

export default async function TenantLayout({
  children,
  params,
}: TenantLayoutProps) {
  const { tenantSlug } = await params;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const tenant = await getTenantBySlug(tenantSlug);
  if (!tenant) notFound();

  const tenants = await getTenantsByUserId(user.id);

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex md:w-60 md:flex-col border-r bg-muted/30">
        <div className="flex h-14 items-center px-4">
          <span className="text-lg font-bold tracking-tight">LinkSpection</span>
        </div>
        <Separator />
        <div className="flex-1 overflow-y-auto">
          <SidebarNav tenantSlug={tenantSlug} />
        </div>
      </aside>

      {/* Main content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top bar */}
        <header className="flex h-14 items-center justify-between border-b px-4 bg-background">
          <div className="flex items-center gap-2">
            <MobileSidebar tenantSlug={tenantSlug} />
            <TenantSwitcher tenants={tenants} currentTenant={tenant} />
          </div>
          <SignOutButton />
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
