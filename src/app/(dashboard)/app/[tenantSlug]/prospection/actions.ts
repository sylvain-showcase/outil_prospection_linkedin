"use server";

import { createClient } from "@/lib/supabase/server";
import { getTenantBySlug } from "@/lib/data/tenants";

export async function submitProspectionUrls(
  tenantSlug: string,
  urls: string[]
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  const tenant = await getTenantBySlug(tenantSlug);
  if (!tenant) {
    return { error: "Tenant not found" };
  }

  // Filter out empty URLs and validate
  const validUrls = urls
    .map((u) => u.trim())
    .filter((u) => u.length > 0 && u.includes("linkedin.com"));

  if (validUrls.length === 0) {
    return { error: "No valid LinkedIn URLs provided" };
  }

  const webhookUrl = process.env.N8N_WEBHOOK_URL;
  if (!webhookUrl) {
    return { error: "N8N webhook URL not configured" };
  }

  try {
    // Trigger N8N webhook — N8N will INSERT results directly into Supabase
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        urls: validUrls,
        tenant_id: tenant.id,
      }),
    });

    if (!response.ok) {
      return {
        error: `N8N webhook returned ${response.status}: ${response.statusText}`,
      };
    }

    return { success: true, count: validUrls.length };
  } catch (err) {
    return {
      error:
        err instanceof Error ? err.message : "Failed to trigger workflow",
    };
  }
}
