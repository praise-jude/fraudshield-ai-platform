import type { SupabaseClient } from "@supabase/supabase-js";
import { buildTrustNarrative } from "./trustNarrative";
import type { ScamReport, TrustEvent, TrustPassport, TrustPassportDetail } from "./types";

/** Shared by the public API route and the public page — same query, same shape. */
export async function getPassportDetailBySlug(
  supabase: SupabaseClient,
  slug: string
): Promise<TrustPassportDetail | null> {
  const { data: row, error } = await supabase
    .from("fraudshield_trust_passports")
    .select("*")
    .eq("public_slug", slug)
    .maybeSingle();

  if (error || !row) return null;

  const [{ data: eventRows }, { data: reportRows }] = await Promise.all([
    supabase
      .from("fraudshield_trust_events")
      .select("*")
      .eq("passport_id", row.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("fraudshield_scam_reports")
      .select("id, report_type, target_value, description, country, status, dispute_statement, disputed_at, created_at")
      .eq("target_passport_id", row.id)
      .eq("status", "published")
      .order("created_at", { ascending: false }),
  ]);

  const passport: TrustPassport = {
    id: row.id,
    subjectType: row.subject_type,
    displayName: row.display_name,
    publicSlug: row.public_slug,
    identityVerified: row.identity_verified,
    identityVerifiedAt: row.identity_verified_at,
    businessRegistrationOnFile: row.business_registration_on_file,
    createdAt: row.created_at,
  };

  const events: TrustEvent[] = (eventRows ?? []).map((e) => ({
    id: e.id,
    eventType: e.event_type,
    detail: e.detail,
    createdAt: e.created_at,
  }));

  const reports: ScamReport[] = (reportRows ?? []).map((r) => ({
    id: r.id,
    reportType: r.report_type,
    targetValue: r.target_value,
    description: r.description,
    country: r.country,
    status: r.status,
    disputeStatement: r.dispute_statement,
    disputedAt: r.disputed_at,
    createdAt: r.created_at,
  }));

  const accountAgeDays = Math.max(0, Math.floor((Date.now() - new Date(row.created_at).getTime()) / 86_400_000));

  return {
    passport,
    events,
    reports,
    riskNarrative: buildTrustNarrative({
      identityVerified: row.identity_verified,
      businessRegistrationOnFile: row.business_registration_on_file,
      publishedReportCount: reports.length,
      disputedReportCount: reports.filter((r) => r.status === "disputed").length,
      accountAgeDays,
    }),
  };
}
