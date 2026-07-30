import RevealSection from "./reveal-section";

const QUOTES = [
  {
    quote: "Having explainable risk factors on every transaction — not just a number — makes it so much easier to trust the AI's call and act on it fast.",
    role: "Fraud Analyst",
  },
  {
    quote: "The case management and audit trail alone would've saved us hours every week during investigations.",
    role: "Risk Manager",
  },
  {
    quote: "Being able to wire fraud checks straight into our signup flow through the API meant we didn't have to change how we build.",
    role: "Fintech Engineering Lead",
  },
];

export default function Testimonials() {
  return (
    <section className="bg-[#050B1F] py-24">
      <div className="mx-auto max-w-6xl px-6">
        <RevealSection className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-extrabold text-white sm:text-4xl">Built With Real Investigators In Mind</h2>
        </RevealSection>

        <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-3">
          {QUOTES.map((t, i) => (
            <RevealSection key={t.role} delay={i * 100}>
              <div className="flex h-full flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-6">
                <i className="fa-solid fa-quote-left mb-4 text-xl text-[#FF9300]/60" />
                <p className="flex-1 text-[14px] leading-relaxed text-white/80">&ldquo;{t.quote}&rdquo;</p>
                <div className="mt-5 text-xs font-bold uppercase tracking-wide text-white/40">{t.role}</div>
              </div>
            </RevealSection>
          ))}
        </div>
      </div>
    </section>
  );
}
