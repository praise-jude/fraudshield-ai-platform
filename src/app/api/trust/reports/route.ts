import { NextResponse } from "next/server";
import { getAuthedUser } from "@/lib/authGuard";
import { createClient } from "@/lib/supabase/server";
import { hasPermission } from "@/lib/permissions";

const REPORT_TYPES = ["phone", "website", "bank_account", "social_profile", "business", "job_offer", "investment_platform"];
const DAILY_LIMIT = 20;

export async function POST(request: Request) {
  const authed = await getAuthedUser();
  if (!authed) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasPermission(authed.role, "use:trust_network")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const reportType = typeof body?.reportType === "string" && REPORT_TYPES.includes(body.reportType) ? body.reportType : null;
  const targetValue = typeof body?.targetValue === "string" ? body.targetValue.trim() : "";
  const description = typeof body?.description === "string" ? body.description.trim() : null;
  const country = typeof body?.country === "string" ? body.country.trim() : null;

  if (!reportType || !targetValue) {
    return NextResponse.json({ error: "reportType and targetValue are required" }, { status: 400 });
  }

  const supabase = await createClient();

  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { count } = await supabase
    .from("fraudshield_scam_reports")
    .select("id", { count: "exact", head: true })
    .eq("reporter_user_id", authed.user.id)
    .gte("created_at", since);

  if ((count ?? 0) >= DAILY_LIMIT) {
    return NextResponse.json({ error: "Daily report limit reached — try again tomorrow" }, { status: 429 });
  }

  const { data: targetPassport } = await supabase
    .from("fraudshield_trust_passports")
    .select("id")
    .eq("display_name", targetValue)
    .maybeSingle();

  const { data: inserted, error } = await supabase
    .from("fraudshield_scam_reports")
    .insert({
      reporter_user_id: authed.user.id,
      report_type: reportType,
      target_value: targetValue,
      target_passport_id: targetPassport?.id ?? null,
      description,
      country,
    })
    .select("id, status")
    .single();

  if (error || !inserted) {
    return NextResponse.json({ error: "Could not submit report" }, { status: 500 });
  }

  // Corroboration check: flips this and any other pending reports for the
  // same target to 'published' once 3+ independent reporters agree.
  const { data: published } = await supabase.rpc("fraudshield_publish_if_corroborated", {
    p_report_type: reportType,
    p_target_value: targetValue,
  });

  return NextResponse.json({ id: inserted.id, status: published ? "published" : "pending" });
}
