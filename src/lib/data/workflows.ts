import { createClient } from "@/lib/supabase/server";
import type { Workflow, WorkflowWithLastRun } from "@/types/database";

export async function getWorkflowsByTenant(
  tenantId: string
): Promise<WorkflowWithLastRun[]> {
  const supabase = await createClient();

  // Fetch workflows
  const { data: workflows, error } = await supabase
    .from("workflows")
    .select("*")
    .eq("tenant_id", tenantId)
    .order("name");

  if (error) throw error;
  if (!workflows || workflows.length === 0) return [];

  // Fetch latest run per workflow
  const workflowIds = workflows.map((w: Workflow) => w.id);
  const { data: runs } = await supabase
    .from("workflow_runs")
    .select("workflow_id, status, started_at")
    .eq("tenant_id", tenantId)
    .in("workflow_id", workflowIds)
    .order("started_at", { ascending: false });

  // Build a map of latest run per workflow
  const latestRunMap = new Map<
    string,
    { status: string; started_at: string }
  >();
  if (runs) {
    for (const run of runs) {
      if (!latestRunMap.has(run.workflow_id)) {
        latestRunMap.set(run.workflow_id, {
          status: run.status,
          started_at: run.started_at,
        });
      }
    }
  }

  return workflows.map((w: Workflow) => {
    const lastRun = latestRunMap.get(w.id);
    return {
      ...w,
      last_run_status: lastRun?.status ?? null,
      last_run_at: lastRun?.started_at ?? null,
    } as WorkflowWithLastRun;
  });
}

export async function getWorkflowById(
  tenantId: string,
  workflowId: string
): Promise<Workflow | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("workflows")
    .select("*")
    .eq("tenant_id", tenantId)
    .eq("id", workflowId)
    .single();

  if (error) return null;
  return data as Workflow;
}
