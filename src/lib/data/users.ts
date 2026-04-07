import { getTenantUsers } from "./tenants";
import type { TenantUser } from "@/types/database";

export async function getUsersForTenant(
  tenantId: string
): Promise<TenantUser[]> {
  return getTenantUsers(tenantId);
}
