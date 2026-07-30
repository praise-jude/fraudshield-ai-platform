import Link from "next/link";
import RevealSection from "./reveal-section";

const TIERS = [
  {
    name: "Starter",
    tagline: "For teams getting started with fraud monitoring",
    features: ["Real-time transaction scoring", "Case management", "Rules engine", "Audit log"],
    cta: "Start Free",
    href: "/auth/sign-up",
    highlight: false,
  },
  {
    name: "Professional",
    tagline: "For growing teams that need deeper investigation tools",
    features: ["Everything in Starter", "Identity network graph", "Watchlist management", "Security center"],
    cta: "Contact Sales",
    href: "mailto:sales@fraudshield.ai",
    highlight: true,
  },
  {
    name: "Enterprise",
    tagline: "For organizations with custom compliance and scale needs",
    features: ["Everything in Professional", "Dedicated support", "Custom roles & workflows", "SLA options"],
    cta: "Contact Sales",
    href: "mailto:sales@fraudshield.ai",
    highlight: false,
  },
];

export default function PricingPreview() {
  return (
    <section id="pricing" className="bg-[#0B1230] py-24">
      <div className="mx-auto max-w-6xl px-6">
        <RevealSection className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-extrabold text-white sm:text-4xl">Simple, Scalable Pricing</h2>
          <p className="mt-4 text-white/60">Start free. Talk to us when you need more.</p>
        </RevealSection>

        <div className="mt-14 grid grid-cols-1 gap-5 lg:grid-cols-3">
          {TIERS.map((tier, i) => (
            <RevealSection key={tier.name} delay={i * 100}>
              <div
                className={`flex h-full flex-col rounded-2xl border p-7 ${
                  tier.highlight
                    ? "border-[#FF9300]/50 bg-gradient-to-b from-[#FF9300]/[0.08] to-transparent"
                    : "border-white/10 bg-white/[0.03]"
                }`}
              >
                <h3 className="text-lg font-extrabold text-white">{tier.name}</h3>
                <p className="mt-1.5 text-[13px] text-white/55">{tier.tagline}</p>
                <ul className="mt-6 flex flex-1 flex-col gap-3">
                  {tier.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-[13.5px] text-white/80">
                      <i className="fa-solid fa-check mt-0.5 flex-none text-[#22C55E]" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  href={tier.href}
                  className={`mt-7 rounded-lg px-4 py-2.5 text-center text-sm font-bold transition ${
                    tier.highlight
                      ? "bg-[#FF9300] text-[#050B1F] hover:bg-[#ffa733]"
                      : "border border-white/15 text-white hover:bg-white/10"
                  }`}
                >
                  {tier.cta}
                </Link>
              </div>
            </RevealSection>
          ))}
        </div>
      </div>
    </section>
  );
}
