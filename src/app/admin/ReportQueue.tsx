"use client";

import { useState } from "react";

export interface PendingReport {
  id: string;
  report_type: string;
  target_value: string;
  description: string | null;
  dispute_statement: string | null;
  status: string;
}

export default function ReportQueue({ reports }: { reports: PendingReport[] }) {
  const [items, setItems] = useState(reports);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<string | null>(null);

  async function decide(id: string, status: "published" | "rejected") {
    const verb = status === "published" ? "Publish this report? Anyone will be able to see it." : "Reject this report?";
    if (!window.confirm(verb)) return;
    setError("");
    setBusy(id);
    const res = await fetch(`/api/admin/reports/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    }).catch(() => null);
    setBusy(null);
    if (!res?.ok) {
      setError("That didn't save. Please try again.");
      return;
    }
    setItems((prev) => prev.filter((r) => r.id !== id));
  }

  if (items.length === 0) return <p className="text-sm text-ink-500">Nothing to review.</p>;

  return (
    <div className="flex flex-col gap-3">
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      {items.map((r) => (
        <div key={r.id} className="rounded-lg border border-ink-200 p-4 dark:border-white/10">
          <div className="break-all text-sm font-bold">{r.target_value}</div>
          <div className="text-xs text-ink-500">
            {r.report_type.replace(/_/g, " ")}, {r.status}
          </div>
          {r.description && <p className="mt-2 text-sm">{r.description}</p>}
          {r.dispute_statement && <p className="mt-2 text-sm">Dispute: {r.dispute_statement}</p>}
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              disabled={busy === r.id}
              onClick={() => decide(r.id, "published")}
              className="cursor-pointer rounded-lg bg-brand px-3 py-1.5 text-xs font-bold text-navy-950 disabled:opacity-50"
            >
              Publish
            </button>
            <button
              type="button"
              disabled={busy === r.id}
              onClick={() => decide(r.id, "rejected")}
              className="cursor-pointer rounded-lg border border-ink-300 px-3 py-1.5 text-xs font-bold disabled:opacity-50 dark:border-white/20"
            >
              Reject
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
