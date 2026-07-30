import RevealSection from "./reveal-section";

const FRAUDSHIELD = [
  "Real-time AI detection",
  "Predictive risk analytics",
  "Explainable AI decisions",
  "API-first integration",
  "Cloud-native architecture",
  "Built for enterprise scale",
];

const TRADITIONAL = [
  "Rule-based only",
  "Manual review bottlenecks",
  "Slow, batch-based detection",
  "High false-positive rates",
];

export default function Comparison() {
  return (
    <section className="bg-[#050B1F] py-24">
      <div className="mx-auto max-w-5xl px-6">
        <RevealSection className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-extrabold text-white sm:text-4xl">Why Choose FraudShield AI</h2>
          <p className="mt-4 text-white/60">A modern approach, not another rules engine bolted onto a spreadsheet.</p>
        </RevealSection>

        <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <RevealSection>
            <div className="h-full rounded-2xl border border-[#22C55E]/25 bg-gradient-to-b from-[#22C55E]/[0.06] to-transparent p-7">
              <div className="mb-5 flex items-center gap-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element -- small static brand mark */}
                <img src="/logo.png" alt="" className="h-7 w-7 rounded-md" />
                <span className="font-extrabold text-white">FraudShield AI</span>
              </div>
              <ul className="flex flex-col gap-3.5">
                {FRAUDSHIELD.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[14px] text-white/85">
                    <i className="fa-solid fa-circle-check mt-0.5 flex-none text-[#22C55E]" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </RevealSection>

          <RevealSection delay={100}>
            <div className="h-full rounded-2xl border border-white/10 bg-white/[0.02] p-7">
              <div className="mb-5 font-extrabold text-white/60">Traditional Systems</div>
              <ul className="flex flex-col gap-3.5">
                {TRADITIONAL.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[14px] text-white/45">
                    <i className="fa-solid fa-circle-xmark mt-0.5 flex-none text-white/30" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </RevealSection>
        </div>
      </div>
    </section>
  );
}
