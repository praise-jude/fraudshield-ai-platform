import RevealSection from "./reveal-section";

const PRACTICES = [
  { icon: "fa-lock", title: "Encrypted in transit", desc: "All traffic is served over TLS end to end." },
  { icon: "fa-database", title: "Row-level security", desc: "Every table enforces access rules at the database layer, not just the app." },
  { icon: "fa-building-shield", title: "Org-scoped isolation", desc: "Your organization's data is never visible to another organization." },
  { icon: "fa-clipboard-list", title: "Full audit logging", desc: "Logins, lockouts, device changes, and case actions are all recorded." },
  { icon: "fa-user-lock", title: "Account lockout", desc: "Repeated failed logins automatically lock the account." },
  { icon: "fa-users-gear", title: "8-role access control", desc: "Granular, role-based permissions from read-only to full admin." },
];

export default function SecurityPractices() {
  return (
    <section id="security" className="bg-[#0B1230] py-24">
      <div className="mx-auto max-w-6xl px-6">
        <RevealSection className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-extrabold text-white sm:text-4xl">Security, Built In</h2>
          <p className="mt-4 text-white/60">
            No badges to hide behind — here&apos;s exactly what protects your data today.
          </p>
        </RevealSection>

        <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PRACTICES.map((p, i) => (
            <RevealSection key={p.title} delay={(i % 3) * 80}>
              <div className="h-full rounded-xl border border-white/10 bg-white/[0.03] p-5">
                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-white/5">
                  <i className={`fa-solid ${p.icon} text-[14px] text-[#22C55E]`} />
                </div>
                <h3 className="text-[14.5px] font-bold text-white">{p.title}</h3>
                <p className="mt-1 text-[13px] leading-relaxed text-white/55">{p.desc}</p>
              </div>
            </RevealSection>
          ))}
        </div>
      </div>
    </section>
  );
}
