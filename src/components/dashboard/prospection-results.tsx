"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import type { ProspectionMessage } from "@/types/database";
import { formatDate } from "@/lib/format";
import {
  RefreshCw,
  Copy,
  Check,
  Eye,
  ExternalLink,
  Loader2,
} from "lucide-react";

const statusConfig: Record<
  string,
  { label: string; variant: "default" | "secondary" | "destructive" | "outline" }
> = {
  completed: { label: "Completed", variant: "default" },
  pending: { label: "Pending", variant: "outline" },
  processing: { label: "Processing", variant: "secondary" },
  failed: { label: "Failed", variant: "destructive" },
};

interface ProspectionResultsProps {
  messages: ProspectionMessage[];
}

export function ProspectionResults({ messages }: ProspectionResultsProps) {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [selectedMessage, setSelectedMessage] =
    useState<ProspectionMessage | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleRefresh = () => {
    setRefreshing(true);
    router.refresh();
    setTimeout(() => setRefreshing(false), 1000);
  };

  const pendingCount = messages.filter(
    (m) => m.status === "pending" || m.status === "processing"
  ).length;

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Results</CardTitle>
            <CardDescription>
              {messages.length} message{messages.length !== 1 ? "s" : ""}
              {pendingCount > 0 && ` · ${pendingCount} processing`}
            </CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={refreshing}
          >
            {refreshing ? (
              <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
            ) : (
              <RefreshCw className="mr-2 h-3.5 w-3.5" />
            )}
            Refresh
          </Button>
        </CardHeader>
        <CardContent>
          {messages.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center">
              No prospection messages yet. Submit LinkedIn URLs above to get
              started.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Company</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="w-24">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {messages.map((msg) => {
                    const sc = statusConfig[msg.status] ?? statusConfig.pending;
                    return (
                      <TableRow key={msg.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">
                              {msg.full_name || "—"}
                            </p>
                            <p className="text-xs text-muted-foreground truncate max-w-[200px]">
                              {msg.headline || msg.profile_url}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {msg.company || "—"}
                        </TableCell>
                        <TableCell>
                          <Badge variant={sc.variant}>{sc.label}</Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {formatDate(msg.created_at)}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            {msg.status === "completed" && msg.message && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-7 text-xs"
                                onClick={() => {
                                  setSelectedMessage(msg);
                                  setDrawerOpen(true);
                                }}
                              >
                                <Eye className="mr-1 h-3 w-3" />
                                View
                              </Button>
                            )}
                            <a
                              href={msg.profile_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-muted-foreground hover:text-foreground"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Message detail drawer */}
      <MessageDrawer
        message={selectedMessage}
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
      />
    </>
  );
}

function MessageDrawer({
  message,
  open,
  onOpenChange,
}: {
  message: ProspectionMessage | null;
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const [copied, setCopied] = useState(false);

  if (!message) return null;

  const handleCopy = async () => {
    if (message.message) {
      await navigator.clipboard.writeText(message.message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{message.full_name || "Prospect"}</SheetTitle>
          <SheetDescription>
            {message.headline || message.profile_url}
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Company</p>
              <p className="font-medium">{message.company || "—"}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Profile</p>
              <a
                href={message.profile_url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-primary hover:underline text-sm inline-flex items-center gap-1"
              >
                View on LinkedIn
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>

          {message.message && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold">Generated Message</p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCopy}
                  className="h-7 text-xs"
                >
                  {copied ? (
                    <>
                      <Check className="mr-1 h-3 w-3" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="mr-1 h-3 w-3" />
                      Copy message
                    </>
                  )}
                </Button>
              </div>
              <div className="rounded-md bg-muted p-4 text-sm leading-relaxed whitespace-pre-wrap">
                {message.message}
              </div>
            </div>
          )}

          {message.error_message && (
            <div className="space-y-2">
              <p className="text-sm font-semibold text-destructive">Error</p>
              <p className="text-sm text-destructive/80">
                {message.error_message}
              </p>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
