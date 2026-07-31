import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getPassportDetailBySlug } from "@/lib/trustPassport";

const EVENT_LABELS: Record<string, string> = {
  passport_created: "Trust Passport created",
  identity_verified: "Identity verified",
  business_registered: "Business registration linked",
  report_disputed: "Disputed a scam report",
  report_resolved: "Report resolved",
};

const REPORT_TYPE_LABELS: Record<string, string> = {
  phone: "Phone number",
  website: "Website",
  bank_account: "Bank account",
  social_profile: "Social media profile",
  business: "Business",
  job_offer: "Job offer",
  investment_platform: "Investment platform",
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return {
    title: `${slug} — FraudShield Trust Passport`,
    description: "Public verification and trust history, powered by FraudShield AI.",
  };
}

export default async function TrustPassportPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();
  const detail = await getPassportDetailBySlug(supabase, slug);

  if (!detail) notFound();

  const { passport, events, reports, riskNarrative } = detail;

  return (
    <div className="min-h-screen bg-[#F3F4F6] py-10 dark:bg-[#0B0F1A]">
      <div className="mx-auto max-w-2xl px-6">
        <div className="mb-6 flex items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element -- small static brand mark */}
          <img src="/logo.png" alt="" className="h-7 w-7 rounded-lg" />
          <span className="text-sm font-extrabold text-[#1F2937] dark:text-white">
            FraudShield <span className="text-[#FF9300]">AI</span> Trust Passport
          </span>
        </div>

        <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#111827]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-bold text-[#1F2937] dark:text-white">{passport.displayName}</h1>
              <div className="text-[12.5px] text-[#6B7280]">
                {passport.subjectType === "business" ? "Business" : "Individual"} · Passport since{" "}
                {new Date(passport.createdAt).toLocaleDateString()}
              </div>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element -- server-generated SVG badge */}
            <img src={`/api/trust/badge/${passport.publicSlug}`} alt="Trust badge" />
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3">
            <ChecklistItem ok={passport.identityVerified} label="Identity Verified" />
            <ChecklistItem ok={passport.businessRegistrationOnFile} label="Registration On File" neutralLabel="No registration on file" />
            <ChecklistItem ok={reports.length === 0} label="No Scam Reports" />
          </div>

          <div className="mt-5 rounded-lg bg-[#F9FAFB] p-4 text-[13.5px] leading-relaxed text-[#374151] dark:bg-white/5 dark:text-white/80">
            {riskNarrative}
          </div>
        </div>

        <div className="mt-5 rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#111827]">
          <h2 className="mb-3 text-xs font-bold uppercase tracking-wide text-[#6B7280]">Trust Timeline</h2>
          {events.length === 0 ? (
            <p className="text-[13px] text-[#9CA3AF]">No timeline events yet.</p>
          ) : (
            <div className="flex flex-col gap-2.5">
              {events.map((e) => (
                <div key={e.id} className="flex justify-between text-[13px]">
                  <span className="text-[#374151] dark:text-white/80">{EVENT_LABELS[e.eventType] ?? e.eventType}</span>
                  <span className="text-[#9CA3AF]">{new Date(e.createdAt).toLocaleDateString()}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {reports.length > 0 && (
          <div className="mt-5 rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#111827]">
            <h2 className="mb-3 text-xs font-bold uppercase tracking-wide text-[#6B7280]">
              Community Reports ({reports.length})
            </h2>
            <div className="flex flex-col gap-3">
              {reports.map((r) => (
                <div key={r.id} className="rounded-lg border border-[#E5E7EB] p-3.5 text-[13px] dark:border-white/10">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#1F2937] dark:text-white">
                      {REPORT_TYPE_LABELS[r.reportType] ?? r.reportType}: {r.targetValue}
                    </span>
                    <span className="text-[11px] text-[#9CA3AF]">{new Date(r.createdAt).toLocaleDateString()}</span>
                  </div>
                  {r.description && <p className="mt-1 text-[#6B7280]">{r.description}</p>}
                  {r.disputeStatement && (
                    <div className="mt-2 rounded bg-[#FFF1DC] p-2.5 text-[12.5px] text-[#92400E] dark:bg-[#FF9300]/10 dark:text-[#FF9300]">
                      <strong>Disputed:</strong> {r.disputeStatement}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <p className="mt-6 text-center text-[11.5px] text-[#9CA3AF]">
          This confidence score and narrative are generated from verified signals only — not a trained AI
          model. Reports require corroboration from multiple independent sources before publishing.
        </p>
      </div>
    </div>
  );
}

function ChecklistItem({ ok, label, neutralLabel }: { ok: boolean; label: string; neutralLabel?: string }) {
  const color = ok ? "#22C55E" : "#9CA3AF";
  const icon = ok ? "fa-circle-check" : "fa-circle-minus";
  return (
    <div className="flex items-center gap-2 rounded-lg bg-[#F9FAFB] px-3 py-2 text-[12px] dark:bg-white/5">
      <i className={`fa-solid ${icon}`} style={{ color }} />
      <span className="text-[#374151] dark:text-white/80">{ok ? label : (neutralLabel ?? `Not ${label.toLowerCase()}`)}</span>
    </div>
  );
}
