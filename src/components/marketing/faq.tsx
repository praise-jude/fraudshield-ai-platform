"use client";

import { useState } from "react";
import RevealSection from "./reveal-section";

const QUESTIONS = [
  {
    q: "How does FraudShield AI work?",
    a: "Every transaction is scored against dozens of risk factors — device, location, velocity, watchlist matches, and more — producing an explainable risk score and recommendation in real time.",
  },
  {
    q: "How accurate is the detection?",
    a: "Detection is rule- and signal-based with full transparency into which factors drove each score, so your team can validate and tune it against your own data rather than trusting a black box.",
  },
  {
    q: "Can I integrate with my existing systems?",
    a: "Yes. FraudShield AI is API-first — every action available in the dashboard is backed by a REST endpoint you can call directly from your own systems.",
  },
  {
    q: "Is customer data encrypted?",
    a: "All traffic is encrypted in transit via TLS, and access to data is enforced at the database layer with row-level security scoped to your organization.",
  },
  {
    q: "How long does integration take?",
    a: "Most teams are sending their first scored transaction within a day — sign up, grab your API credentials, and call the endpoint.",
  },
];

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="bg-[#0B1230] py-24">
      <div className="mx-auto max-w-3xl px-6">
        <RevealSection className="text-center">
          <h2 className="text-3xl font-extrabold text-white sm:text-4xl">Frequently Asked Questions</h2>
        </RevealSection>

        <RevealSection delay={100}>
          <div className="mt-12 flex flex-col gap-3">
            {QUESTIONS.map((item, i) => {
              const isOpen = open === i;
              return (
                <div key={item.q} className="rounded-xl border border-white/10 bg-white/[0.03]">
                  <button
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                  >
                    <span className="text-[14.5px] font-bold text-white">{item.q}</span>
                    <i className={`fa-solid fa-chevron-down flex-none text-xs text-white/40 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-[13.5px] leading-relaxed text-white/60">{item.a}</div>
                  )}
                </div>
              );
            })}
          </div>
        </RevealSection>
      </div>
    </section>
  );
}
