"use client";

import { useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { StatusBadge } from "./status-badge";
import { formatDateFull, formatDuration } from "@/lib/format";
import type { WorkflowRun } from "@/types/database";
import { Copy, Check, ChevronDown, ChevronRight } from "lucide-react";

interface RunDetailsDrawerProps {
  run: WorkflowRun | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function RunDetailsDrawer({
  run,
  open,
  onOpenChange,
}: RunDetailsDrawerProps) {
  if (!run) return null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            Run Details
            <StatusBadge status={run.status} />
          </SheetTitle>
          <SheetDescription>Run ID: {run.id}</SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Started</p>
              <p className="font-medium">{formatDateFull(run.started_at)}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Ended</p>
              <p className="font-medium">{formatDateFull(run.ended_at)}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Duration</p>
              <p className="font-medium">{formatDuration(run.duration_ms)}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Status</p>
              <StatusBadge status={run.status} />
            </div>
          </div>

          <Separator />

          <JsonSection title="Payload" data={run.payload} />
          <JsonSection title="Result" data={run.result} />
          <JsonSection title="Error" data={run.error} />
        </div>
      </SheetContent>
    </Sheet>
  );
}

function JsonSection({
  title,
  data,
}: {
  title: string;
  data: Record<string, unknown> | null;
}) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!data || Object.keys(data).length === 0) return null;

  const jsonStr = JSON.stringify(data, null, 2);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(jsonStr);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-1 text-sm font-semibold hover:text-foreground text-muted-foreground transition-colors"
        >
          {expanded ? (
            <ChevronDown className="h-4 w-4" />
          ) : (
            <ChevronRight className="h-4 w-4" />
          )}
          {title}
          <Badge variant="outline" className="ml-2 text-xs font-normal">
            {Object.keys(data).length} keys
          </Badge>
        </button>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleCopy}
          className="h-7 text-xs"
        >
          {copied ? (
            <>
              <Check className="mr-1 h-3 w-3" />
              Copied
            </>
          ) : (
            <>
              <Copy className="mr-1 h-3 w-3" />
              Copy
            </>
          )}
        </Button>
      </div>
      {expanded && (
        <pre className="overflow-x-auto rounded-md bg-muted p-3 text-xs leading-relaxed">
          <code>{jsonStr}</code>
        </pre>
      )}
    </div>
  );
}
