const SEGMENTS = [
  { icon: "fa-building-columns", label: "Banks" },
  { icon: "fa-mobile-screen", label: "Fintech" },
  { icon: "fa-umbrella", label: "Insurance" },
  { icon: "fa-cart-shopping", label: "E-commerce" },
  { icon: "fa-landmark", label: "Government" },
  { icon: "fa-shop", label: "SMEs" },
  { icon: "fa-money-bill-transfer", label: "Payment Providers" },
];

export default function TrustBar() {
  return (
    <section className="border-y border-white/10 bg-[#050B1F] py-10">
      <div className="mx-auto max-w-6xl px-6">
        <p className="mb-6 text-center text-xs font-semibold uppercase tracking-[0.15em] text-white/40">
          Built for every industry fraud touches
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-5">
          {SEGMENTS.map((s) => (
            <div key={s.label} className="flex items-center gap-2 text-white/50">
              <i className={`fa-solid ${s.icon} text-base`} />
              <span className="text-sm font-semibold">{s.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
