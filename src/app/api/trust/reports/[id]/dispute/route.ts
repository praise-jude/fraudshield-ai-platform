import { NextResponse } from "next/server";
import { getAuthedUser } from "@/lib/authGuard";
import { createClient } from "@/lib/supabase/server";

// Only the owner of the passport a *published* report names can dispute it —
// enforced by the fs_scam_reports_update_disputer RLS policy, which also
// pins the resulting status to exactly 'disputed' (see the migration).
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const authed = await getAuthedUser();
  if (!authed) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await request.json().catch(() => null);
  const statement = typeof body?.statement === "string" ? body.statement.trim() : "";
  if (!statement) return NextResponse.json({ error: "A dispute statement is required" }, { status: 400 });

  const supabase = await createClient();

  const { data: updated, error } = await supabase
    .from("fraudshield_scam_reports")
    .update({ status: "disputed", dispute_statement: statement, disputed_at: new Date().toISOString() })
    .eq("id", id)
    .select("id, target_passport_id")
    .maybeSingle();

  if (error || !updated) {
    return NextResponse.json({ error: "Report not found, not published, or not yours to dispute" }, { status: 403 });
  }

  if (updated.target_passport_id) {
    await supabase.from("fraudshield_trust_events").insert({
      passport_id: updated.target_passport_id,
      event_type: "report_disputed",
    });
  }

  return NextResponse.json({ ok: true });
}
