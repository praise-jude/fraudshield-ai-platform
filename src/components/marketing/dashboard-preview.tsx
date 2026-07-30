import RevealSection from "./reveal-section";

const KPIS = [
  { label: "Transactions Today", value: "4,812", color: "#60A5FA" },
  { label: "Safe", value: "94%", color: "#22C55E" },
  { label: "Blocked", value: "38", color: "#EF4444" },
  { label: "Fraud Prevented", value: "$62,140", color: "#FF9300" },
];

const FEED = [
  { name: "A. Ngozi", detail: "Nigeria · Android", amount: "₦48,200", risk: "Low", color: "#22C55E" },
  { name: "T. Okafor", detail: "Ghana · Web", amount: "$920", risk: "Medium", color: "#EAB308" },
  { name: "Unknown (VPN)", detail: "Unknown · Emulator", amount: "$4,300", risk: "Critical", color: "#EF4444" },
  { name: "F. Bello", detail: "Kenya · iOS", amount: "$140", risk: "Low", color: "#22C55E" },
];

const BARS = [42, 68, 55, 80, 60, 90, 74];

export default function DashboardPreview() {
  return (
    <section id="dashboard-preview" className="bg-[#050B1F] py-24">
      <div className="mx-auto max-w-6xl px-6">
        <RevealSection className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-extrabold text-white sm:text-4xl">See It In Action</h2>
          <p className="mt-4 text-white/60">Live risk scoring, alerts, and analytics — all in one console.</p>
        </RevealSection>

        <RevealSection delay={100}>
          <div className="mt-14 overflow-hidden rounded-2xl border border-white/10 bg-[#0B1230] shadow-[0_20px_80px_rgba(0,0,0,0.5)]">
            <div className="flex items-center gap-1.5 border-b border-white/10 px-5 py-3">
              <span className="h-2.5 w-2.5 rounded-full bg-[#EF4444]/60" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#EAB308]/60" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#22C55E]/60" />
              <span className="ml-3 flex items-center gap-1.5 text-xs font-medium text-white/40">
                <span className="h-1.5 w-1.5 animate-rm-pulse rounded-full bg-[#22C55E]" />
                Live monitoring
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 p-5 sm:grid-cols-4">
              {KPIS.map((kpi) => (
                <div key={kpi.label} className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                  <div className="text-[10px] font-semibold uppercase tracking-wide text-white/40">{kpi.label}</div>
                  <div className="mt-1 text-xl font-extrabold" style={{ color: kpi.color }}>
                    {kpi.value}
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-3 p-5 pt-0 lg:grid-cols-[1.4fr_1fr]">
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                <div className="mb-3 text-xs font-bold text-white/70">Live Transaction Feed</div>
                <div className="flex flex-col gap-2.5">
                  {FEED.map((tx) => (
                    <div key={tx.name} className="flex items-center justify-between gap-2 text-[12.5px]">
                      <div className="min-w-0">
                        <div className="truncate font-semibold text-white">{tx.name}</div>
                        <div className="truncate text-white/40">{tx.detail}</div>
                      </div>
                      <div className="flex-none text-right font-bold text-white">{tx.amount}</div>
                      <span
                        className="flex-none rounded-full px-2 py-0.5 text-[10px] font-bold"
                        style={{ background: `${tx.color}22`, color: tx.color }}
                      >
                        {tx.risk}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                <div className="mb-3 text-xs font-bold text-white/70">Detection Accuracy (7d)</div>
                <div className="flex h-28 items-end gap-2">
                  {BARS.map((h, i) => (
                    <div
                      key={i}
                      className="flex-1 rounded-t bg-gradient-to-t from-[#000F9A] to-[#3B82F6]"
                      style={{ height: `${h}%` }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </RevealSection>
      </div>
    </section>
  );
}
