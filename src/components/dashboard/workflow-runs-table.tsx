"use client";

import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "./status-badge";
import { RunDetailsDrawer } from "./run-details-drawer";
import { formatDate, formatDuration } from "@/lib/format";
import type { WorkflowRun } from "@/types/database";
import { Eye } from "lucide-react";

interface WorkflowRunsTableProps {
  runs: WorkflowRun[];
}

export function WorkflowRunsTable({ runs }: WorkflowRunsTableProps) {
  const [selectedRun, setSelectedRun] = useState<WorkflowRun | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleViewDetails = (run: WorkflowRun) => {
    setSelectedRun(run);
    setDrawerOpen(true);
  };

  return (
    <>
      {runs.length === 0 ? (
        <p className="text-sm text-muted-foreground py-8 text-center">
          No runs recorded for this workflow.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Status</TableHead>
                <TableHead>Started</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Ended</TableHead>
                <TableHead className="w-24">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {runs.map((run) => (
                <TableRow key={run.id}>
                  <TableCell>
                    <StatusBadge status={run.status} />
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {formatDate(run.started_at)}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {formatDuration(run.duration_ms)}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {formatDate(run.ended_at)}
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleViewDetails(run)}
                      className="h-7 text-xs"
                    >
                      <Eye className="mr-1 h-3 w-3" />
                      Details
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <RunDetailsDrawer
        run={selectedRun}
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
      />
    </>
  );
}
