"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { analyzeScamText, type ScamAnalysis } from "@/lib/scamText";

export default function ScamMessageAnalyzerView() {
  const [text, setText] = useState("");
  const [result, setResult] = useState<ScamAnalysis | null>(null);

  function handleAnalyze() {
    if (!text.trim()) return;
    setResult(analyzeScamText(text));
  }

  return (
    <div className="flex max-w-[720px] flex-col gap-4">
      <div className="flex items-start gap-2.5 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] px-4 py-3 text-[12.5px] text-[#6B7280] dark:border-white/10 dark:bg-white/5">
        <i className="fa-solid fa-circle-info mt-0.5 flex-none text-[#9CA3AF]" />
        <div>
          This analyzer looks for common scam phrasing and link patterns — it&apos;s a heuristic, not a
          trained fraud-detection model, and can miss novel scams or flag legitimate messages. Always
          verify through an official channel before acting on any message.
        </div>
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Paste an SMS, WhatsApp, or email message here…"
        rows={7}
        className="w-full resize-y rounded-lg border border-[#E5E7EB] p-3.5 font-sans text-[13.5px] outline-none dark:border-white/10 dark:bg-[#111827] dark:text-white"
      />
      <Button className="w-fit bg-[#FF9300] hover:bg-[#000F9A]" onClick={handleAnalyze} disabled={!text.trim()}>
        Analyze message
      </Button>

      {result && (
        <div className="flex flex-col gap-3 rounded-lg border border-[#E5E7EB] bg-white p-5 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1),0_2px_4px_-2px_rgba(0,0,0,0.1)] dark:border-white/10 dark:bg-[#111827]">
          <div className="flex items-center justify-between">
            <div className="text-[13px] font-semibold text-[#6B7280]">Risk Assessment</div>
            <span
              className="rounded-full px-3 py-1.5 text-[12px] font-bold"
              style={{ background: result.bucket.bg, color: result.bucket.color }}
            >
              {result.bucket.label.toUpperCase()} · {result.score}
            </span>
          </div>

          {result.factors.length === 0 ? (
            <div className="text-[13px] text-[#9CA3AF]">
              No known scam patterns detected. This doesn&apos;t guarantee the message is safe.
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {result.factors.map((factor) => (
                <div
                  key={factor.code}
                  className="flex items-center justify-between gap-3 rounded-lg bg-[#F9FAFB] px-3.5 py-2.5 text-[13px] dark:bg-white/5"
                >
                  <span className="text-[#374151] dark:text-white/80">{factor.label}</span>
                  <span className="flex-none font-semibold text-[#EF4444]">+{factor.weight}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
