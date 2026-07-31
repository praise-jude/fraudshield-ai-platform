import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import type { TrustMapEntry } from "@/lib/types";

export const metadata: Metadata = {
  title: "Global Fraud Map — FraudShield AI",
  description: "Publicly reported and corroborated scam activity, aggregated by country and category.",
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

export default async function TrustMapPage() {
  const supabase = await createClient();
  const { data: rows } = await supabase
    .from("fraudshield_scam_reports")
    .select("country, report_type")
    .eq("status", "published")
    .not("country", "is", null);

  const counts = new Map<string, TrustMapEntry>();
  for (const row of rows ?? []) {
    const key = `${row.country}::${row.report_type}`;
    const existing = counts.get(key);
    if (existing) existing.count += 1;
    else counts.set(key, { country: row.country as string, reportType: row.report_type, count: 1 });
  }
  const entries = Array.from(counts.values()).sort((a, b) => b.count - a.count);

  return (
    <div className="min-h-screen bg-[#F3F4F6] py-10 dark:bg-[#0B0F1A]">
      <div className="mx-auto max-w-2xl px-6">
        <div className="mb-6 flex items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element -- small static brand mark */}
          <img src="/logo.png" alt="" className="h-7 w-7 rounded-lg" />
          <span className="text-sm font-extrabold text-[#1F2937] dark:text-white">
            FraudShield <span className="text-[#FF9300]">AI</span> Global Fraud Map
          </span>
        </div>

        <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#111827]">
          <p className="mb-4 text-[12.5px] text-[#6B7280]">
            Aggregated counts of <strong>corroborated, published</strong> community scam reports by country and
            category. This is real, cumulative data from the FraudShield community — it starts empty and grows
            as reports are verified.
          </p>

          {entries.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[#E5E7EB] px-4 py-8 text-center text-[13px] text-[#9CA3AF] dark:border-white/10">
              No corroborated reports yet.
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {entries.map((e) => (
                <div
                  key={`${e.country}-${e.reportType}`}
                  className="flex items-center justify-between rounded-lg bg-[#F9FAFB] px-4 py-2.5 text-[13px] dark:bg-white/5"
                >
                  <span className="text-[#374151] dark:text-white/80">
                    {e.country} · {REPORT_TYPE_LABELS[e.reportType] ?? e.reportType}
                  </span>
                  <span className="font-bold text-[#1F2937] dark:text-white">{e.count}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
