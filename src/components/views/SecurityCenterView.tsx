"use client";

import { summarizeSecurityEvents } from "@/lib/securityAggregation";
import type { AuditLogEntry } from "@/lib/types";

interface SecurityCenterViewProps {
  entries: AuditLogEntry[];
  loading: boolean;
}

export default function SecurityCenterView({ entries, loading }: SecurityCenterViewProps) {
  if (loading) {
    return <div className="text-sm text-[#6B7280]">Loading…</div>;
  }

  const summary = summarizeSecurityEvents(entries);
  const cards = [
    { label: "Failed logins", value: summary.failedLogins, color: "#EF4444" },
    { label: "Account lockouts", value: summary.lockouts, color: "#B98900" },
    { label: "New-device logins", value: summary.newDeviceLogins, color: "#FF9300" },
    { label: "New-country logins", value: summary.newCountryLogins, color: "#000F9A" },
  ];

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {cards.map((c) => (
          <div
            key={c.label}
            className="rounded-lg border border-[#E5E7EB] bg-white p-5 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1),0_2px_4px_-2px_rgba(0,0,0,0.1)] dark:border-white/10 dark:bg-[#111827]"
          >
            <div className="mb-2 text-[12px] font-semibold uppercase tracking-[0.04em] text-[#6B7280]">
              {c.label}
            </div>
            <div className="text-[26px] font-extrabold" style={{ color: c.color }}>
              {c.value}
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-lg border border-[#E5E7EB] bg-white p-5 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1),0_2px_4px_-2px_rgba(0,0,0,0.1)] dark:border-white/10 dark:bg-[#111827]">
        <div className="mb-3.5 text-[15px] font-bold text-[#1F2937] dark:text-white">
          Most active source IPs (failed/suspicious activity)
        </div>
        {summary.topIps.length === 0 ? (
          <p className="text-sm text-[#9CA3AF]">No suspicious activity recorded yet.</p>
        ) : (
          <div className="flex flex-col gap-2.5">
            {summary.topIps.map((row) => (
              <div key={row.ip} className="flex items-center justify-between text-[13px]">
                <span className="font-mono text-[#374151] dark:text-white/80">{row.ip}</span>
                <span className="font-semibold text-[#6B7280]">{row.count} events</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
