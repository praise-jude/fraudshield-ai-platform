import RevealSection from "./reveal-section";

const INDUSTRIES = [
  { icon: "fa-building-columns", label: "Banking" },
  { icon: "fa-mobile-screen", label: "Fintech" },
  { icon: "fa-umbrella", label: "Insurance" },
  { icon: "fa-cart-shopping", label: "E-commerce" },
  { icon: "fa-heart-pulse", label: "Healthcare" },
  { icon: "fa-landmark", label: "Government" },
  { icon: "fa-tower-cell", label: "Telecommunications" },
  { icon: "fa-truck-fast", label: "Logistics" },
  { icon: "fa-graduation-cap", label: "Education" },
  { icon: "fa-bitcoin-sign", label: "Cryptocurrency" },
  { icon: "fa-gamepad", label: "Gaming" },
  { icon: "fa-store", label: "Retail" },
];

export default function Industries() {
  return (
    <section id="industries" className="bg-[#050B1F] py-24">
      <div className="mx-auto max-w-6xl px-6">
        <RevealSection className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-extrabold text-white sm:text-4xl">Built For Every Industry</h2>
          <p className="mt-4 text-white/60">Wherever money and identity move, fraud follows — we cover it.</p>
        </RevealSection>

        <div className="mt-14 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {INDUSTRIES.map((ind, i) => (
            <RevealSection key={ind.label} delay={(i % 4) * 60}>
              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-4 transition hover:border-[#3B82F6]/40">
                <div className="flex h-9 w-9 flex-none items-center justify-center rounded-lg bg-white/5">
                  <i className={`fa-solid ${ind.icon} text-[14px] text-[#60A5FA]`} />
                </div>
                <span className="text-[13.5px] font-semibold text-white/85">{ind.label}</span>
              </div>
            </RevealSection>
          ))}
        </div>
      </div>
    </section>
  );
}
