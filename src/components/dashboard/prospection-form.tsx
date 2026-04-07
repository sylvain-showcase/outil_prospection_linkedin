"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { submitProspectionUrls } from "@/app/(dashboard)/app/[tenantSlug]/prospection/actions";
import { Loader2, Plus, X, Send } from "lucide-react";

interface ProspectionFormProps {
  tenantSlug: string;
}

export function ProspectionForm({ tenantSlug }: ProspectionFormProps) {
  const [urls, setUrls] = useState<string[]>([""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const router = useRouter();

  const addField = () => {
    if (urls.length < 10) {
      setUrls([...urls, ""]);
    }
  };

  const removeField = (index: number) => {
    if (urls.length > 1) {
      setUrls(urls.filter((_, i) => i !== index));
    }
  };

  const updateUrl = (index: number, value: string) => {
    const updated = [...urls];
    updated[index] = value;
    setUrls(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    const result = await submitProspectionUrls(tenantSlug, urls);

    if (result.error) {
      setError(result.error);
      setLoading(false);
      return;
    }

    setSuccess(
      `${result.count} profile${result.count !== 1 ? "s" : ""} sent for processing. Results will appear below as they complete.`
    );
    setUrls([""]);
    setLoading(false);
    router.refresh();
  };

  const nonEmptyCount = urls.filter((u) => u.trim().length > 0).length;

  return (
    <Card>
      <CardHeader>
        <CardTitle>New Prospection</CardTitle>
        <CardDescription>
          Enter LinkedIn profile URLs to generate personalized outreach messages
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-3">
            {urls.map((url, index) => (
              <div key={index} className="flex items-center gap-2">
                <div className="flex-1">
                  <Label htmlFor={`url-${index}`} className="sr-only">
                    Profile URL {index + 1}
                  </Label>
                  <Input
                    id={`url-${index}`}
                    type="url"
                    placeholder="https://www.linkedin.com/in/username"
                    value={url}
                    onChange={(e) => updateUrl(index, e.target.value)}
                  />
                </div>
                {urls.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeField(index)}
                    className="shrink-0 h-9 w-9 text-muted-foreground hover:text-destructive"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
          </div>

          {urls.length < 10 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addField}
              className="text-xs"
            >
              <Plus className="mr-1 h-3 w-3" />
              Add URL ({urls.length}/10)
            </Button>
          )}

          {error && (
            <p className="text-sm text-destructive font-medium">{error}</p>
          )}
          {success && (
            <p className="text-sm text-green-600 font-medium">{success}</p>
          )}

          <Button
            type="submit"
            disabled={loading || nonEmptyCount === 0}
            className="w-full sm:w-auto"
          >
            {loading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Send className="mr-2 h-4 w-4" />
            )}
            Launch prospection ({nonEmptyCount})
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
