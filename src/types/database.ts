// ─── Database types matching Supabase tables ───

export type Tenant = {
  id: string;
  name: string;
  slug: string;
  created_at: string;
  updated_at: string;
};

export type TenantUser = {
  tenant_id: string;
  user_id: string;
  role: string;
  created_at: string;
};

export type Workflow = {
  id: string;
  tenant_id: string;
  name: string;
  source: string;
  external_id: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type WorkflowRunStatus = "success" | "failure" | "running" | "pending";

export type WorkflowRun = {
  id: string;
  tenant_id: string;
  workflow_id: string;
  status: WorkflowRunStatus;
  started_at: string | null;
  ended_at: string | null;
  duration_ms: number | null;
  payload: Record<string, unknown>;
  result: Record<string, unknown>;
  error: Record<string, unknown>;
  created_at: string;
};

export type AppEvent = {
  id: string;
  tenant_id: string;
  type: string;
  data: Record<string, unknown> | null;
  created_at: string;
};

// ─── Extended types for joined queries ───

export type WorkflowWithLastRun = Workflow & {
  last_run_status: WorkflowRunStatus | null;
  last_run_at: string | null;
};

export type WorkflowRunWithWorkflow = WorkflowRun & {
  workflow_name: string;
};

// ─── Prospection (N8N integration) ───

export type ProspectionMessage = {
  id: string;
  tenant_id: string;
  batch_id: string;
  profile_url: string;
  full_name: string | null;
  headline: string | null;
  company: string | null;
  message: string | null;
  status: "pending" | "processing" | "completed" | "failed";
  error_message: string | null;
  created_at: string;
};
