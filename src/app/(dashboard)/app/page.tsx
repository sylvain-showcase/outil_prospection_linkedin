import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getTenantsByUserId } from "@/lib/data/tenants";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Building2, ArrowRight } from "lucide-react";
import { SignOutButton } from "@/components/dashboard/sign-out-button";

export default async function TenantSelectorPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const tenants = await getTenantsByUserId(user.id);

  // If user belongs to exactly one tenant, redirect directly
  if (tenants.length === 1) {
    redirect(`/app/${tenants[0].slug}/overview`);
  }

  return (
    <div className="min-h-screen bg-muted/30 px-4 py-12">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Select a workspace</h1>
            <p className="text-muted-foreground text-sm mt-1">
              Choose the workspace you want to access
            </p>
          </div>
          <SignOutButton />
        </div>

        {tenants.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Building2 className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
              <p className="text-muted-foreground">
                You don&apos;t belong to any workspace yet.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {tenants.map((tenant) => (
              <Link key={tenant.id} href={`/app/${tenant.slug}/overview`}>
                <Card className="hover:border-primary/30 hover:shadow-sm transition-all cursor-pointer">
                  <CardHeader className="flex flex-row items-center justify-between py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                        <Building2 className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-base">
                          {tenant.name}
                        </CardTitle>
                        <CardDescription className="text-xs">
                          {tenant.slug}
                        </CardDescription>
                      </div>
                    </div>
                    <Button variant="ghost" size="icon">
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
