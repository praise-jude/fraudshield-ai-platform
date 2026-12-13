"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { addCaseNote, getCaseDetail } from "@/lib/apiClient";
import type { CaseDetail, CaseResolution } from "@/lib/types";
import EvidencePanel from "./EvidencePanel";

interface CaseDetailPanelProps {
  txId: string;
  onClose: () => void;
  onAdvance: (txId: string, resolution?: CaseResolution) => void;
}

const RESOLUTION_OPTIONS: { value: CaseResolution; label: string }[] = [
  { value: "confirmed_fraud", label: "Confirmed fraud" },
  { value: "false_positive", label: "False positive" },
  { value: "resolved_legitimate", label: "Resolved — legitimate" },
];

const EVENT_META: Record<string, { label: string; icon: string }> = {
  case_created: { label: "Case opened", icon: "fa-solid fa-folder-plus" },
  status_changed: { label: "Status changed", icon: "fa-solid fa-arrows-rotate" },
  note_added: { label: "Note added", icon: "fa-solid fa-note-sticky" },
};

function eventMeta(eventType: string) {
  return EVENT_META[eventType] ?? { label: eventType, icon: "fa-solid fa-circle-dot" };
}

export default function CaseDetailPanel({ txId, onClose, onAdvance }: CaseDetailPanelProps) {
  const [detail, setDetail] = useState<CaseDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [noteText, setNoteText] = useState("");
  const [error, setError] = useState("");
  const [resolution, setResolution] = useState<CaseResolution>("resolved_legitimate");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getCaseDetail(txId)
      .then((data) => {
        if (!cancelled) {
          setDetail(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setError("Couldn't load this case. Close it and try again.");
      });
    return () => {
      cancelled = true;
    };
  }, [txId]);

  async function handleAddNote() {
    if (!noteText.trim()) return;
    setError("");
    try {
      const { note } = await addCaseNote(txId, noteText.trim());
      setNoteText("");
      setDetail((prev) => (prev ? { ...prev, notes: [note, ...prev.notes] } : prev));
    } catch {
      setError("Couldn't save the note. Please try again.");
    }
  }

  function handleResolve() {
    onAdvance(txId, resolution);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40" onClick={onClose}>
      <div
        className="flex h-full w-full max-w-[560px] flex-col overflow-y-auto bg-white p-6 dark:bg-ink-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-ink-800 dark:text-white">Case detail</h2>
          <button onClick={onClose} className="text-ink-500">
            <i className="fa-solid fa-xmark text-lg" />
          </button>
        </div>

        {error && (
          <p role="alert" className="mb-3 text-sm text-danger">
            {error}
          </p>
        )}

        {loading || !detail ? (
          <div className="text-sm text-ink-500">Loading…</div>
        ) : (
          <div className="flex flex-col gap-6">
            <section>
              <div className="text-[15px] font-bold text-ink-800 dark:text-white">
                {detail.case.tx.customer} · {detail.case.tx.amountDisplay}
              </div>
              <div className="mt-0.5 text-[12.5px] text-ink-500">
                {detail.case.tx.country} · {detail.case.tx.device} · {detail.case.tx.ip}
              </div>
            </section>

            <section>
              <EvidencePanel riskScore={detail.case.tx.riskScore} riskFactors={detail.case.tx.riskFactors} />
            </section>

            {detail.case.status === "new" && (
              <section className="rounded-lg border border-ink-200 p-3 dark:border-white/10">
                <Button className="w-full bg-brand hover:bg-brand-deep" onClick={() => onAdvance(txId)}>
                  Start investigating
                </Button>
              </section>
            )}
            {detail.case.status === "investigating" && (
              <section className="flex items-center gap-2 rounded-lg border border-ink-200 p-3 dark:border-white/10">
                <Select value={resolution} onValueChange={(v) => setResolution(v as CaseResolution)}>
                  <SelectTrigger className="flex-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {RESOLUTION_OPTIONS.map((o) => (
                      <SelectItem key={o.value} value={o.value}>
                        {o.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button className="bg-brand hover:bg-brand-deep" onClick={handleResolve}>
                  Resolve
                </Button>
              </section>
            )}

            <section>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-ink-500">Notes</h3>
              <div className="mb-2 flex gap-2">
                <input
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Add an investigation note…"
                  className="flex-1 rounded-lg border border-ink-200 px-3 py-2 text-sm dark:border-white/10 dark:bg-night dark:text-white"
                />
                <Button size="sm" onClick={handleAddNote}>
                  Add
                </Button>
              </div>
              <div className="flex flex-col gap-2">
                {detail.notes.map((n) => (
                  <div key={n.id} className="rounded-lg bg-ink-50 p-3 text-sm dark:bg-white/5">
                    <div className="text-ink-800 dark:text-white">{n.note}</div>
                    <div className="mt-1 text-[11px] text-ink-400">
                      {n.authorName} · {new Date(n.createdAt).toLocaleString()}
                    </div>
                  </div>
                ))}
                {detail.notes.length === 0 && <p className="text-sm text-ink-400">No notes yet.</p>}
              </div>
            </section>

            <section>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-ink-500">Timeline</h3>
              <div className="flex flex-col gap-3">
                {detail.events.map((ev) => {
                  const meta = eventMeta(ev.eventType);
                  return (
                    <div key={ev.id} className="flex items-center justify-between gap-3 text-sm">
                      <span className="flex items-center gap-2 text-ink-700 dark:text-white/80">
                        <i className={meta.icon} style={{ color: "#9CA3AF", fontSize: 12 }} />
                        {meta.label}
                        {ev.actorName ? ` · ${ev.actorName}` : ""}
                      </span>
                      <span className="text-ink-400">{new Date(ev.createdAt).toLocaleTimeString()}</span>
                    </div>
                  );
                })}
              </div>
            </section>

            <section>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-ink-500">
                Linked activity ({detail.linkedActivity.length})
              </h3>
              <div className="flex flex-col gap-2">
                {detail.linkedActivity.map((la) => (
                  <div key={la.transaction.id} className="rounded-lg border border-ink-200 p-2.5 text-sm dark:border-white/10">
                    <div className="text-ink-800 dark:text-white">
                      {la.transaction.customer} · {la.transaction.amountDisplay}
                    </div>
                    <div className="text-[11px] text-ink-400">
                      Same {la.matchType}: {la.matchValue}
                    </div>
                  </div>
                ))}
                {detail.linkedActivity.length === 0 && (
                  <p className="text-sm text-ink-400">No related activity found.</p>
                )}
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
