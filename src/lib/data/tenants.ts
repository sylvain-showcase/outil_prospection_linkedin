import { createClient } from "@/lib/supabase/server";
import type { Tenant, TenantUser } from "@/types/database";

export async function getTenantsByUserId(userId: string): Promise<Tenant[]> {
  const supabase = await createClient();
  const { data: tenantUsers, error: tuError } = await supabase
    .from("tenant_users")
    .select("tenant_id")
    .eq("user_id", userId);

  if (tuError) throw tuError;
  if (!tenantUsers || tenantUsers.length === 0) return [];

  const tenantIds = tenantUsers.map((tu: { tenant_id: string }) => tu.tenant_id);
  const { data, error } = await supabase
    .from("tenants")
    .select("*")
    .in("id", tenantIds)
    .order("name");

  if (error) throw error;
  return (data as Tenant[]) ?? [];
}

export async function getTenantBySlug(slug: string): Promise<Tenant | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tenants")
    .select("*")
    .eq("slug", slug)
    .single();

  if (error) return null;
  return data as Tenant;
}

export async function getTenantUsers(tenantId: string): Promise<TenantUser[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tenant_users")
    .select("*")
    .eq("tenant_id", tenantId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data as TenantUser[]) ?? [];
}
