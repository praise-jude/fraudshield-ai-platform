"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  claimTrustPassport,
  getMyTrustPassport,
  linkIdentityVerificationToPassport,
  submitScamReport,
  verifyIdentity,
} from "@/lib/apiClient";
import type { IdentityVerificationResult, ScamReportType, TrustSubjectType } from "@/lib/types";

interface TrustNetworkViewProps {
  canClaimBusiness: boolean;
  canVerifyIdentity: boolean;
}

const REPORT_TYPE_OPTIONS: { value: ScamReportType; label: string }[] = [
  { value: "phone", label: "Phone number" },
  { value: "website", label: "Website" },
  { value: "bank_account", label: "Bank account" },
  { value: "social_profile", label: "Social media profile" },
  { value: "business", label: "Business" },
  { value: "job_offer", label: "Job offer" },
  { value: "investment_platform", label: "Investment platform" },
];

export default function TrustNetworkView({ canClaimBusiness, canVerifyIdentity }: TrustNetworkViewProps) {
  const [slug, setSlug] = useState<string | null | undefined>(undefined);
  const [subjectType, setSubjectType] = useState<TrustSubjectType>("individual");
  const [displayName, setDisplayName] = useState("");
  const [claiming, setClaiming] = useState(false);
  const [claimError, setClaimError] = useState<string | null>(null);

  const [selfNin, setSelfNin] = useState("");
  const [selfConsent, setSelfConsent] = useState(false);
  const [selfVerifying, setSelfVerifying] = useState(false);
  const [selfVerifyError, setSelfVerifyError] = useState<string | null>(null);
  const [selfVerifyResult, setSelfVerifyResult] = useState<IdentityVerificationResult | null>(null);
  const [linkedToPassport, setLinkedToPassport] = useState(false);

  const [reportForm, setReportForm] = useState({ reportType: "website" as ScamReportType, targetValue: "", description: "", country: "" });
  const [submittingReport, setSubmittingReport] = useState(false);
  const [reportResult, setReportResult] = useState<string | null>(null);

  useEffect(() => {
    getMyTrustPassport().then((data) => setSlug(data.publicSlug));
  }, []);

  async function handleClaim() {
    if (!displayName.trim()) return;
    setClaiming(true);
    setClaimError(null);
    try {
      const { publicSlug } = await claimTrustPassport({ subjectType, displayName: displayName.trim() });
      setSlug(publicSlug);
    } catch (err) {
      setClaimError(err instanceof Error ? err.message : "Could not claim passport");
    } finally {
      setClaiming(false);
    }
  }

  async function handleSelfVerify() {
    if (!selfNin.trim() || !selfConsent) return;
    setSelfVerifying(true);
    setSelfVerifyError(null);
    try {
      const { result } = await verifyIdentity(selfNin.trim(), selfConsent);
      setSelfVerifyResult(result);
    } catch {
      setSelfVerifyError("Verification failed — check the NIN and try again.");
    } finally {
      setSelfVerifying(false);
    }
  }

  async function handleLinkVerification() {
    if (!slug) return;
    await linkIdentityVerificationToPassport(slug);
    setLinkedToPassport(true);
  }

  async function handleReport() {
    if (!reportForm.targetValue.trim()) return;
    setSubmittingReport(true);
    setReportResult(null);
    try {
      const { status } = await submitScamReport({
        reportType: reportForm.reportType,
        targetValue: reportForm.targetValue.trim(),
        description: reportForm.description.trim() || undefined,
        country: reportForm.country.trim() || undefined,
      });
      setReportResult(
        status === "published"
          ? "Published — corroborated by enough independent reports."
          : "Submitted. It'll go public once corroborated by other reports, or after review."
      );
      setReportForm({ reportType: "website", targetValue: "", description: "", country: "" });
    } catch (err) {
      setReportResult(err instanceof Error ? err.message : "Could not submit report");
    } finally {
      setSubmittingReport(false);
    }
  }

  return (
    <div className="flex max-w-[720px] flex-col gap-8">
      <div className="flex items-start gap-2.5 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] px-4 py-3 text-[12.5px] text-[#6B7280] dark:border-white/10 dark:bg-white/5">
        <i className="fa-solid fa-circle-info mt-0.5 flex-none text-[#9CA3AF]" />
        <div>
          Trust Passports and scam reports are <strong>public</strong> — visible to anyone, including
          unauthenticated visitors, once published. A single report doesn&apos;t go public on its own; it
          needs corroboration from other independent reporters first, or manual review.
        </div>
      </div>

      <section>
        <h3 className="mb-2 text-[15px] font-bold text-[#1F2937] dark:text-white">My Trust Passport</h3>

        {slug === undefined && <p className="text-sm text-[#6B7280]">Loading…</p>}

        {slug === null && (
          <div className="flex flex-col gap-3 rounded-lg border border-[#E5E7EB] p-5 dark:border-white/10">
            <div className="flex flex-col gap-1.5">
              <Label>Type</Label>
              <Select value={subjectType} onValueChange={(v) => setSubjectType(v as TrustSubjectType)}>
                <SelectTrigger className="w-full sm:w-64">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="individual">Individual</SelectItem>
                  {canClaimBusiness && <SelectItem value="business">Business (this organization)</SelectItem>}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Display name</Label>
              <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="How you'll appear publicly" />
            </div>
            {claimError && <p className="text-[12px] text-red-500">{claimError}</p>}
            <Button
              className="w-fit bg-[#FF9300] hover:bg-[#000F9A]"
              disabled={!displayName.trim() || claiming}
              onClick={handleClaim}
            >
              {claiming ? "Claiming…" : "Claim my Trust Passport"}
            </Button>
          </div>
        )}

        {slug && (
          <div className="flex flex-col gap-4 rounded-lg border border-[#E5E7EB] bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#111827]">
            <div className="flex flex-wrap items-center gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element -- server-generated PNG, no next/image benefit */}
              <img src={`/api/trust/passports/${slug}/qr`} alt="Trust passport QR code" className="h-24 w-24 rounded-lg border border-[#E5E7EB] dark:border-white/10" />
              <div className="flex flex-col gap-1.5">
                <a
                  href={`/trust/${slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[13.5px] font-semibold text-[#FF9300] hover:underline"
                >
                  View public passport →
                </a>
                <div className="text-[12px] text-[#6B7280]">
                  Embed badge:
                  <code className="ml-1.5 rounded bg-[#F3F4F6] px-1.5 py-0.5 text-[11px] dark:bg-white/10">
                    {`<img src="/api/trust/badge/${slug}" alt="FraudShield Trust Badge" />`}
                  </code>
                </div>
              </div>
            </div>

            {canVerifyIdentity && (
              <div className="border-t border-[#E5E7EB] pt-4 dark:border-white/10">
                <h4 className="mb-1 text-xs font-bold uppercase tracking-wide text-[#6B7280]">Verify My Identity</h4>
                <p className="mb-3 text-[12px] text-[#9CA3AF]">
                  Runs a NIN lookup on your own identity. Nothing about the verified name/DOB/photo is
                  stored — only a &quot;verified&quot; checkmark and date get added to your public passport,
                  and only if you choose to link it below.
                </p>
                <div className="flex flex-col gap-2">
                  <Input value={selfNin} onChange={(e) => setSelfNin(e.target.value)} placeholder="Enter your NIN" />
                  <label className="flex items-center gap-2 text-[12.5px] text-[#6B7280]">
                    <input type="checkbox" checked={selfConsent} onChange={(e) => setSelfConsent(e.target.checked)} />
                    I consent to this verification
                  </label>
                  <Button
                    size="sm"
                    disabled={!selfNin.trim() || !selfConsent || selfVerifying}
                    onClick={handleSelfVerify}
                    className="w-fit bg-[#FF9300] hover:bg-[#000F9A]"
                  >
                    {selfVerifying ? "Verifying…" : "Verify"}
                  </Button>
                  {selfVerifyError && <p className="text-[12px] text-red-500">{selfVerifyError}</p>}
                </div>

                {selfVerifyResult && (
                  <div className="mt-3 flex flex-col gap-2 rounded-lg bg-[#F9FAFB] p-3 text-[13px] dark:bg-white/5">
                    <div className="text-[#1F2937] dark:text-white/90">
                      Verified: {[selfVerifyResult.firstName, selfVerifyResult.lastName].filter(Boolean).join(" ")}
                    </div>
                    {linkedToPassport ? (
                      <span className="text-[12px] font-semibold text-[#22C55E]">
                        <i className="fa-solid fa-circle-check mr-1" />
                        Added to your Trust Passport
                      </span>
                    ) : (
                      <Button size="sm" variant="outline" className="w-fit" onClick={handleLinkVerification}>
                        Add this verification to my Trust Passport
                      </Button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </section>

      <section>
        <h3 className="mb-2 text-[15px] font-bold text-[#1F2937] dark:text-white">Report a Scam</h3>
        <div className="flex flex-col gap-3 rounded-lg border border-[#E5E7EB] p-5 dark:border-white/10">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label>Type</Label>
              <Select value={reportForm.reportType} onValueChange={(v) => setReportForm({ ...reportForm, reportType: v as ScamReportType })}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {REPORT_TYPE_OPTIONS.map((o) => (
                    <SelectItem key={o.value} value={o.value}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Value (phone, website, account, etc.)</Label>
              <Input value={reportForm.targetValue} onChange={(e) => setReportForm({ ...reportForm, targetValue: e.target.value })} />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Country (optional)</Label>
            <Input value={reportForm.country} onChange={(e) => setReportForm({ ...reportForm, country: e.target.value })} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>What happened (optional)</Label>
            <Input value={reportForm.description} onChange={(e) => setReportForm({ ...reportForm, description: e.target.value })} />
          </div>
          {reportResult && <p className="text-[12.5px] text-[#6B7280]">{reportResult}</p>}
          <Button
            className="w-fit bg-[#FF9300] hover:bg-[#000F9A]"
            disabled={!reportForm.targetValue.trim() || submittingReport}
            onClick={handleReport}
          >
            {submittingReport ? "Submitting…" : "Submit report"}
          </Button>
        </div>
      </section>

      <a href="/trust/map" target="_blank" rel="noreferrer" className="text-[13.5px] font-semibold text-[#FF9300] hover:underline">
        View Global Fraud Map →
      </a>
    </div>
  );
}
