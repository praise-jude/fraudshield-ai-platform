import RevealSection from "./reveal-section";

const INPUTS = ["Transactions", "Device", "User", "IP Address", "Location", "Browser", "Biometrics"];
const PIPELINE = [
  { icon: "fa-database", label: "Signal Inputs" },
  { icon: "fa-microchip", label: "AI Models" },
  { icon: "fa-gauge-high", label: "Risk Engine" },
  { icon: "fa-circle-check", label: "Fraud Decision" },
];

export default function AiEngine() {
  return (
    <section className="bg-[#050B1F] py-24">
      <div className="mx-auto max-w-6xl px-6">
        <RevealSection className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-extrabold text-white sm:text-4xl">Inside the AI Engine</h2>
          <p className="mt-4 text-white/60">Every signal, weighed together, in real time.</p>
        </RevealSection>

        <RevealSection delay={100}>
          <div className="mt-14 rounded-2xl border border-white/10 bg-white/[0.03] p-6 sm:p-10">
            <div className="mb-8 flex flex-wrap justify-center gap-2.5">
              {INPUTS.map((input) => (
                <span
                  key={input}
                  className="rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-white/70"
                >
                  {input}
                </span>
              ))}
            </div>

            <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-between sm:gap-2">
              {PIPELINE.map((stage, i) => (
                <div key={stage.label} className="flex flex-col items-center gap-3 sm:flex-row">
                  <div className="flex flex-col items-center gap-2">
                    <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-[#000F9A] to-[#3B82F6] shadow-[0_0_24px_rgba(59,130,246,0.35)]">
                      <i className={`fa-solid ${stage.icon} text-lg text-white`} />
                    </div>
                    <span className="text-center text-xs font-semibold text-white/70">{stage.label}</span>
                  </div>
                  {i < PIPELINE.length - 1 && (
                    <i className="fa-solid fa-arrow-right hidden text-white/25 sm:block" />
                  )}
                  {i < PIPELINE.length - 1 && <i className="fa-solid fa-arrow-down text-white/25 sm:hidden" />}
                </div>
              ))}
            </div>
          </div>
        </RevealSection>
      </div>
    </section>
  );
}
