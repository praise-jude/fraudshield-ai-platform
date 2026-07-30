import Link from "next/link";

const FLOATING_CARDS = [
  { icon: "fa-gauge-high", label: "Risk Score", value: "12 · Low", color: "#22C55E", pos: "left-[-4%] top-[8%]" },
  { icon: "fa-brain", label: "AI Decision", value: "Approved", color: "#3B82F6", pos: "right-[-6%] top-[18%]" },
  { icon: "fa-user-check", label: "Identity Verified", value: "98.2% match", color: "#22C55E", pos: "left-[-8%] top-[52%]" },
  { icon: "fa-ban", label: "Transaction Blocked", value: "Risk 94", color: "#EF4444", pos: "right-[-2%] bottom-[14%]" },
  { icon: "fa-satellite-dish", label: "Live Monitoring", value: "Active", color: "#FF9300", pos: "left-[18%] bottom-[-6%]" },
];

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-[#050B1F] pb-24 pt-20 md:pb-32 md:pt-28">
      {/* ambient glow */}
      <div className="pointer-events-none absolute left-1/2 top-0 h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-[#000F9A]/30 blur-[120px]" />
      <div className="pointer-events-none absolute right-0 top-1/3 h-[400px] w-[400px] rounded-full bg-[#FF9300]/10 blur-[100px]" />

      <div className="relative mx-auto max-w-5xl px-6 text-center">
        <div className="mx-auto mb-6 flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-semibold text-white/70 backdrop-blur">
          <span className="h-1.5 w-1.5 animate-rm-pulse rounded-full bg-[#22C55E]" />
          Real-time AI fraud detection
        </div>

        <h1 className="text-balance text-4xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-5xl md:text-6xl">
          Stop Fraud Before It <span className="bg-gradient-to-r from-[#3B82F6] via-[#60A5FA] to-[#22C55E] bg-clip-text text-transparent">Happens</span> with AI
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-balance text-lg leading-relaxed text-white/60">
          FraudShield AI continuously monitors transactions, identities, accounts, and user behavior in real
          time to detect suspicious activity before fraud causes damage.
        </p>

        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/auth/sign-up"
            className="w-full rounded-lg bg-[#FF9300] px-7 py-3.5 text-center text-[15px] font-bold text-[#050B1F] shadow-[0_0_30px_rgba(255,147,0,0.4)] transition hover:bg-[#ffa733] sm:w-auto"
          >
            Start Free — No Card Required
          </Link>
          <a
            href="#dashboard-preview"
            className="w-full rounded-lg border border-white/15 bg-white/5 px-7 py-3.5 text-center text-[15px] font-semibold text-white backdrop-blur transition hover:bg-white/10 sm:w-auto"
          >
            <i className="fa-solid fa-play mr-2 text-xs" />
            See It In Action
          </a>
        </div>
      </div>

      {/* illustration */}
      <div className="relative mx-auto mt-20 h-[320px] max-w-3xl px-6 sm:h-[380px]">
        <div className="absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-[#000F9A] to-[#3B82F6] shadow-[0_0_80px_rgba(59,130,246,0.5)]">
          <div className="flex h-full w-full items-center justify-center">
            <i className="fa-solid fa-shield-halved text-6xl text-white/90" />
          </div>
          <div className="absolute inset-0 animate-[rm-pulse_2.4s_ease-in-out_infinite] rounded-full border border-white/20" />
        </div>

        {FLOATING_CARDS.map((card) => (
          <div
            key={card.label}
            className={`absolute hidden w-[168px] rounded-xl border border-white/10 bg-white/[0.06] p-3 shadow-[0_8px_24px_rgba(0,0,0,0.4)] backdrop-blur-lg sm:block ${card.pos}`}
          >
            <div className="flex items-center gap-2">
              <div
                className="flex h-7 w-7 flex-none items-center justify-center rounded-md"
                style={{ background: `${card.color}22` }}
              >
                <i className={`fa-solid ${card.icon} text-[11px]`} style={{ color: card.color }} />
              </div>
              <div className="min-w-0">
                <div className="truncate text-[10px] font-semibold uppercase tracking-wide text-white/50">
                  {card.label}
                </div>
                <div className="truncate text-[12.5px] font-bold text-white">{card.value}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
