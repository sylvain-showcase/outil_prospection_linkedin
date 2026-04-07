import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getTenantBySlug } from "@/lib/data/tenants";
import { getOverviewKpis } from "@/lib/data/runs";
import { getRecentRuns } from "@/lib/data/runs";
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
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { formatDuration, formatDate } from "@/lib/format";
import {
  Activity,
  CheckCircle2,
  XCircle,
  Timer,
  ArrowRight,
} from "lucide-react";

interface OverviewPageProps {
  params: Promise<{ tenantSlug: string }>;
}

export default async function OverviewPage({ params }: OverviewPageProps) {
  const { tenantSlug } = await params;
  const tenant = await getTenantBySlug(tenantSlug);
  if (!tenant) notFound();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Overview</h1>
        <p className="text-muted-foreground text-sm">
          Last 7 days performance summary
        </p>
      </div>

      <Suspense fallback={<KpisSkeleton />}>
        <KpiCards tenantId={tenant.id} />
      </Suspense>

      <Suspense fallback={<RecentRunsSkeleton />}>
        <RecentRunsTable tenantId={tenant.id} tenantSlug={tenantSlug} />
      </Suspense>
    </div>
  );
}

async function KpiCards({ tenantId }: { tenantId: string }) {
  const kpis = await getOverviewKpis(tenantId);

  const cards = [
    {
      title: "Total Runs",
      value: kpis.totalRuns.toLocaleString(),
      description: "Last 7 days",
      icon: Activity,
    },
    {
      title: "Success Rate",
      value: `${kpis.successRate}%`,
      description: "Last 7 days",
      icon: CheckCircle2,
    },
    {
      title: "Failed Runs",
      value: kpis.failedRuns.toLocaleString(),
      description: "Last 7 days",
      icon: XCircle,
    },
    {
      title: "Avg Duration",
      value: formatDuration(kpis.avgDurationMs),
      description: "Last 7 days",
      icon: Timer,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.title}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {card.title}
            </CardTitle>
            <card.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{card.value}</div>
            <p className="text-xs text-muted-foreground">{card.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

async function RecentRunsTable({
  tenantId,
  tenantSlug,
}: {
  tenantId: string;
  tenantSlug: string;
}) {
  const runs = await getRecentRuns(tenantId, 20);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Runs</CardTitle>
        <CardDescription>Last 20 workflow runs</CardDescription>
      </CardHeader>
      <CardContent>
        {runs.length === 0 ? (
          <p className="text-sm text-muted-foreground py-8 text-center">
            No runs recorded yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Workflow</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Started</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {runs.map((run) => (
                  <TableRow key={run.id}>
                    <TableCell className="font-medium">
                      {run.workflow_name}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={run.status} />
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDate(run.started_at)}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDuration(run.duration_ms)}
                    </TableCell>
                    <TableCell>
                      <Link
                        href={`/app/${tenantSlug}/workflows/${run.workflow_id}`}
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

function KpisSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <Card key={i}>
          <CardHeader className="pb-2">
            <Skeleton className="h-4 w-24" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-8 w-20 mb-1" />
            <Skeleton className="h-3 w-16" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function RecentRunsSkeleton() {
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
