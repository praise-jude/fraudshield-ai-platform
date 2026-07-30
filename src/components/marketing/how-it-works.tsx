import RevealSection from "./reveal-section";

const STEPS = [
  { icon: "fa-arrow-right-arrow-left", title: "Collect the transaction", desc: "Amount, device, IP, location, and customer context captured instantly." },
  { icon: "fa-brain", title: "AI analyzes fraud signals", desc: "Hundreds of behavioral and contextual signals are weighed in real time." },
  { icon: "fa-gauge-high", title: "A risk score is generated", desc: "An explainable score, with the exact factors that produced it." },
  { icon: "fa-circle-check", title: "Approve, review, or block", desc: "Low risk clears instantly; high risk is blocked or escalated for review." },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-[#050B1F] py-24">
      <div className="mx-auto max-w-6xl px-6">
        <RevealSection className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-extrabold text-white sm:text-4xl">How It Works</h2>
          <p className="mt-4 text-white/60">From transaction to decision in under a second.</p>
        </RevealSection>

        <div className="relative mt-16 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="absolute left-0 right-0 top-6 hidden h-px bg-gradient-to-r from-transparent via-white/15 to-transparent lg:block" />
          {STEPS.map((step, i) => (
            <RevealSection key={step.title} delay={i * 100}>
              <div className="relative flex flex-col items-center text-center">
                <div className="relative z-10 mb-5 flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-[#0B1230] shadow-[0_0_20px_rgba(59,130,246,0.3)]">
                  <i className={`fa-solid ${step.icon} text-[16px] text-[#60A5FA]`} />
                </div>
                <div className="mb-1 text-xs font-bold uppercase tracking-wide text-[#FF9300]">Step {i + 1}</div>
                <h3 className="text-[15px] font-bold text-white">{step.title}</h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-white/55">{step.desc}</p>
              </div>
            </RevealSection>
          ))}
        </div>
      </div>
    </section>
  );
}
