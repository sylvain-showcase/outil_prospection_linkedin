import { createClient } from "@/lib/supabase/server";
import type { WorkflowRun, WorkflowRunWithWorkflow } from "@/types/database";

export async function getRecentRuns(
  tenantId: string,
  limit = 20
): Promise<WorkflowRunWithWorkflow[]> {
  const supabase = await createClient();

  const { data: runs, error } = await supabase
    .from("workflow_runs")
    .select("*, workflows(name)")
    .eq("tenant_id", tenantId)
    .order("started_at", { ascending: false })
    .limit(limit);

  if (error) throw error;
  if (!runs) return [];

  return runs.map(
    (r: WorkflowRun & { workflows: { name: string } | null }) => ({
      ...r,
      workflow_name: r.workflows?.name ?? "Unknown",
      workflows: undefined,
    })
  ) as WorkflowRunWithWorkflow[];
}

export async function getRunsByWorkflow(
  tenantId: string,
  workflowId: string,
  limit = 50
): Promise<WorkflowRun[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("workflow_runs")
    .select("*")
    .eq("tenant_id", tenantId)
    .eq("workflow_id", workflowId)
    .order("started_at", { ascending: false })
    .limit(limit);

  if (error) throw error;
  return (data as WorkflowRun[]) ?? [];
}

export type OverviewKpis = {
  totalRuns: number;
  successRate: number;
  failedRuns: number;
  avgDurationMs: number;
};

export async function getOverviewKpis(
  tenantId: string
): Promise<OverviewKpis> {
  const supabase = await createClient();
  const sevenDaysAgo = new Date(
    Date.now() - 7 * 24 * 60 * 60 * 1000
  ).toISOString();

  const { data, error } = await supabase
    .from("workflow_runs")
    .select("status, duration_ms")
    .eq("tenant_id", tenantId)
    .gte("started_at", sevenDaysAgo);

  if (error) throw error;

  const runs = data ?? [];
  const totalRuns = runs.length;
  const successRuns = runs.filter(
    (r: { status: string }) => r.status === "success"
  ).length;
  const failedRuns = runs.filter(
    (r: { status: string }) => r.status === "failure"
  ).length;
  const durations = runs
    .map((r: { duration_ms: number | null }) => r.duration_ms)
    .filter((d): d is number => d !== null);
  const avgDurationMs =
    durations.length > 0
      ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length)
      : 0;
  const successRate =
    totalRuns > 0 ? Math.round((successRuns / totalRuns) * 100) : 0;

  return { totalRuns, successRate, failedRuns, avgDurationMs };
}
