import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getTenantBySlug } from "@/lib/data/tenants";
import { getProspectionMessages } from "@/lib/data/prospection";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ProspectionForm } from "@/components/dashboard/prospection-form";
import { ProspectionResults } from "@/components/dashboard/prospection-results";

interface ProspectionPageProps {
  params: Promise<{ tenantSlug: string }>;
}

export default async function ProspectionPage({
  params,
}: ProspectionPageProps) {
  const { tenantSlug } = await params;
  const tenant = await getTenantBySlug(tenantSlug);
  if (!tenant) notFound();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Prospection</h1>
        <p className="text-muted-foreground text-sm">
          Generate personalized LinkedIn outreach messages with AI
        </p>
      </div>

      <ProspectionForm tenantSlug={tenantSlug} />

      <Suspense fallback={<ResultsSkeleton />}>
        <ResultsSection tenantId={tenant.id} />
      </Suspense>
    </div>
  );
}

async function ResultsSection({ tenantId }: { tenantId: string }) {
  const messages = await getProspectionMessages(tenantId, 50);
  return <ProspectionResults messages={messages} />;
}

function ResultsSkeleton() {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-4 w-32" />
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
