import { createClient } from "@/lib/supabase/server";
import type { ProspectionMessage } from "@/types/database";

export async function getProspectionMessages(
  tenantId: string,
  limit = 50
): Promise<ProspectionMessage[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("prospection_messages")
    .select("*")
    .eq("tenant_id", tenantId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw error;
  return (data as ProspectionMessage[]) ?? [];
}

export async function createPendingMessages(
  tenantId: string,
  batchId: string,
  urls: string[]
): Promise<ProspectionMessage[]> {
  const supabase = await createClient();
  const rows = urls.map((url) => ({
    tenant_id: tenantId,
    batch_id: batchId,
    profile_url: url.trim(),
    status: "pending" as const,
  }));

  const { data, error } = await supabase
    .from("prospection_messages")
    .insert(rows)
    .select();

  if (error) throw error;
  return (data as ProspectionMessage[]) ?? [];
}
