import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

// This API route is called by N8N at the end of each loop iteration
// to send back the prospection result for a single profile.
//
// Expected body:
// {
//   "tenant_id": "...",
//   "batch_id": "...",
//   "profile_url": "https://linkedin.com/in/...",
//   "full_name": "John Doe",
//   "headline": "CEO at ...",
//   "company": "Acme Corp",
//   "message": "Hello, ...",
//   "status": "completed" | "failed",
//   "error_message": "..." (optional, if failed)
// }

export async function POST(request: NextRequest) {
  // Verify callback secret
  const secret = request.headers.get("x-callback-secret");
  const expectedSecret = process.env.N8N_CALLBACK_SECRET;

  if (expectedSecret && secret !== expectedSecret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const {
      tenant_id,
      batch_id,
      profile_url,
      full_name,
      headline,
      company,
      message,
      status = "completed",
      error_message,
    } = body;

    if (!tenant_id || !profile_url) {
      return NextResponse.json(
        { error: "tenant_id and profile_url are required" },
        { status: 400 }
      );
    }

    // Use service-role-like client (no cookies needed for API callback)
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { cookies: { getAll: () => [], setAll: () => {} } }
    );

    // Try to update existing pending row by matching batch_id + profile_url
    if (batch_id) {
      const { data: existing } = await supabase
        .from("prospection_messages")
        .select("id")
        .eq("tenant_id", tenant_id)
        .eq("batch_id", batch_id)
        .eq("profile_url", profile_url)
        .eq("status", "pending")
        .limit(1)
        .single();

      if (existing) {
        const { error: updateErr } = await supabase
          .from("prospection_messages")
          .update({
            full_name: full_name || null,
            headline: headline || null,
            company: company || null,
            message: message || null,
            status,
            error_message: error_message || null,
          })
          .eq("id", existing.id);

        if (updateErr) {
          return NextResponse.json(
            { error: updateErr.message },
            { status: 500 }
          );
        }

        return NextResponse.json({ success: true, updated: existing.id });
      }
    }

    // Fallback: insert a new row if no pending row was found
    const { data, error } = await supabase
      .from("prospection_messages")
      .insert({
        tenant_id,
        batch_id: batch_id || crypto.randomUUID(),
        profile_url,
        full_name: full_name || null,
        headline: headline || null,
        company: company || null,
        message: message || null,
        status,
        error_message: error_message || null,
      })
      .select("id")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, inserted: data.id });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unknown error" },
      { status: 500 }
    );
  }
}
