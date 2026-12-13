"use client";

import { useState } from "react";
import { analyzeScamText, type ScamAnalysis } from "@/lib/scamText";

function verdict(score: number) {
  if (score === 0) return { title: "No known warning signs found", advice: "This does not mean the message is safe. New scams can get past this check." };
  if (score <= 30) return { title: "Be careful", advice: "Confirm with the sender through a number or app you already trust before you act." };
  return { title: "This looks like a scam", advice: "Do not pay, click any link or share any code. Contact the company yourself using its official number." };
}

export default function MessageChecker() {
  const [text, setText] = useState("");
  const [result, setResult] = useState<ScamAnalysis | null>(null);

  return (
    <form
      className="mt-5"
      onSubmit={(e) => {
        e.preventDefault();
        if (text.trim()) setResult(analyzeScamText(text));
      }}
    >
      <label htmlFor="message" className="sr-only">
        Message to check
      </label>
      <textarea
        id="message"
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setResult(null);
        }}
        rows={6}
        placeholder="Paste the message here"
        className="w-full resize-y rounded-xl border border-ink-300 bg-white p-4 text-[15px] outline-none focus:border-brand focus:ring-2 focus:ring-brand/30 dark:border-white/15 dark:bg-ink-900"
      />
      <button
        type="submit"
        disabled={!text.trim()}
        className="mt-3 w-full cursor-pointer rounded-xl bg-brand px-5 py-3 text-[15px] font-bold text-navy-950 hover:bg-brand-light disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
      >
        Check message
      </button>

      <div aria-live="polite">
        {result && (
          <div className="mt-5 overflow-hidden rounded-xl border border-ink-200 bg-white dark:border-white/10 dark:bg-ink-900">
            <div className="border-l-4 p-5" style={{ borderColor: result.score === 0 ? "#9CA3AF" : result.score <= 30 ? "#EAB308" : "#EF4444" }}>
              <h2 className="text-lg font-bold">{verdict(result.score).title}</h2>
              <p className="mt-1 text-[14px] leading-relaxed text-ink-600 dark:text-ink-300">{verdict(result.score).advice}</p>
              {result.factors.length > 0 && (
                <ul className="mt-4 flex list-disc flex-col gap-1 pl-5 text-[14px]">
                  {result.factors.map((factor) => (
                    <li key={factor.code}>{factor.label}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </div>
    </form>
  );
}
