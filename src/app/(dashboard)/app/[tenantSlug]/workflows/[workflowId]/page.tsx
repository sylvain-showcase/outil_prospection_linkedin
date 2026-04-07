import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getTenantBySlug } from "@/lib/data/tenants";
import { getWorkflowById } from "@/lib/data/workflows";
import { getRunsByWorkflow } from "@/lib/data/runs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { WorkflowRunsTable } from "@/components/dashboard/workflow-runs-table";
import { ArrowLeft } from "lucide-react";

interface WorkflowDetailPageProps {
  params: Promise<{ tenantSlug: string; workflowId: string }>;
}

export default async function WorkflowDetailPage({
  params,
}: WorkflowDetailPageProps) {
  const { tenantSlug, workflowId } = await params;
  const tenant = await getTenantBySlug(tenantSlug);
  if (!tenant) notFound();

  const workflow = await getWorkflowById(tenant.id, workflowId);
  if (!workflow) notFound();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href={`/app/${tenantSlug}/workflows`}>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">
              {workflow.name}
            </h1>
            <Badge variant={workflow.is_active ? "default" : "secondary"}>
              {workflow.is_active ? "Active" : "Inactive"}
            </Badge>
          </div>
          <p className="text-muted-foreground text-sm">
            Source: {workflow.source}
            {workflow.external_id && ` · ${workflow.external_id}`}
          </p>
        </div>
      </div>

      <Suspense fallback={<RunsTableSkeleton />}>
        <RunsSection tenantId={tenant.id} workflowId={workflowId} />
      </Suspense>
    </div>
  );
}

async function RunsSection({
  tenantId,
  workflowId,
}: {
  tenantId: string;
  workflowId: string;
}) {
  const runs = await getRunsByWorkflow(tenantId, workflowId, 50);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Runs</CardTitle>
        <CardDescription>
          Last {runs.length} run{runs.length !== 1 ? "s" : ""}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <WorkflowRunsTable runs={runs} />
      </CardContent>
    </Card>
  );
}

function RunsTableSkeleton() {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-4 w-32" />
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
