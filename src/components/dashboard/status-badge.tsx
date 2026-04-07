import { Badge } from "@/components/ui/badge";
import type { WorkflowRunStatus } from "@/types/database";

const statusConfig: Record<
  WorkflowRunStatus,
  { label: string; variant: "default" | "secondary" | "destructive" | "outline" }
> = {
  success: { label: "Success", variant: "default" },
  failure: { label: "Failed", variant: "destructive" },
  running: { label: "Running", variant: "secondary" },
  pending: { label: "Pending", variant: "outline" },
};

export function StatusBadge({ status }: { status: WorkflowRunStatus | null }) {
  if (!status) return <Badge variant="outline">N/A</Badge>;
  const config = statusConfig[status] ?? { label: status, variant: "outline" as const };
  return <Badge variant={config.variant}>{config.label}</Badge>;
}
