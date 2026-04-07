import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getTenantBySlug } from "@/lib/data/tenants";
import { getWorkflowsByTenant } from "@/lib/data/workflows";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { formatDate } from "@/lib/format";
import { ArrowRight } from "lucide-react";

interface WorkflowsPageProps {
  params: Promise<{ tenantSlug: string }>;
}

export default async function WorkflowsPage({ params }: WorkflowsPageProps) {
  const { tenantSlug } = await params;
  const tenant = await getTenantBySlug(tenantSlug);
  if (!tenant) notFound();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Workflows</h1>
        <p className="text-muted-foreground text-sm">
          Manage and monitor your workflows
        </p>
      </div>

      <Suspense fallback={<WorkflowsTableSkeleton />}>
        <WorkflowsTable tenantId={tenant.id} tenantSlug={tenantSlug} />
      </Suspense>
    </div>
  );
}

async function WorkflowsTable({
  tenantId,
  tenantSlug,
}: {
  tenantId: string;
  tenantSlug: string;
}) {
  const workflows = await getWorkflowsByTenant(tenantId);

  return (
    <Card>
      <CardHeader>
        <CardTitle>All Workflows</CardTitle>
        <CardDescription>
          {workflows.length} workflow{workflows.length !== 1 ? "s" : ""}{" "}
          configured
        </CardDescription>
      </CardHeader>
      <CardContent>
        {workflows.length === 0 ? (
          <p className="text-sm text-muted-foreground py-8 text-center">
            No workflows configured yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Source</TableHead>
                  <TableHead>Last Run</TableHead>
                  <TableHead>Last Run At</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {workflows.map((workflow) => (
                  <TableRow key={workflow.id}>
                    <TableCell>
                      <Link
                        href={`/app/${tenantSlug}/workflows/${workflow.id}`}
                        className="font-medium hover:underline"
                      >
                        {workflow.name}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={workflow.is_active ? "default" : "secondary"}
                      >
                        {workflow.is_active ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {workflow.source}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={workflow.last_run_status} />
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDate(workflow.last_run_at)}
                    </TableCell>
                    <TableCell>
                      <Link
                        href={`/app/${tenantSlug}/workflows/${workflow.id}`}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function WorkflowsTableSkeleton() {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-4 w-48" />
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
