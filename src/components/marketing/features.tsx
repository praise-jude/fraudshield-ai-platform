import RevealSection from "./reveal-section";

const FEATURES = [
  { icon: "fa-bolt", title: "Real-Time Fraud Detection", desc: "Detect suspicious activity the instant it happens, not after the fact." },
  { icon: "fa-gauge-high", title: "AI Risk Scoring", desc: "Every transaction gets a dynamic, explainable fraud score." },
  { icon: "fa-id-card", title: "Identity Verification", desc: "Verify who your customers really are before fraud occurs." },
  { icon: "fa-arrow-right-arrow-left", title: "Transaction Monitoring", desc: "Continuous monitoring across every payment, every channel." },
  { icon: "fa-chart-line", title: "Behavioral Analytics", desc: "AI flags unusual behavior patterns that rules-based systems miss." },
  { icon: "fa-mobile-screen-button", title: "Device Fingerprinting", desc: "Automatically identify cloned, spoofed, or suspicious devices." },
  { icon: "fa-earth-africa", title: "Geolocation Intelligence", desc: "Flag impossible travel and logins from unexpected locations." },
  { icon: "fa-scale-balanced", title: "Anti-Money Laundering", desc: "Screen transactions against AML rules automatically." },
  { icon: "fa-user-shield", title: "Know Your Customer", desc: "Automate KYC verification at onboarding, not after the damage." },
  { icon: "fa-file-shield", title: "Document Verification", desc: "Verify passports, national IDs, and driver's licenses." },
  { icon: "fa-face-viewfinder", title: "Face Matching", desc: "Match a live selfie against a government-issued ID photo." },
  { icon: "fa-bell", title: "Fraud Alerts", desc: "Instant alerts by email, SMS, push notification, or dashboard." },
  { icon: "fa-folder-open", title: "AI Case Management", desc: "Fraud investigations organized automatically, evidence included." },
  { icon: "fa-lightbulb", title: "Explainable AI", desc: "See exactly which signals drove every AI decision — no black box." },
  { icon: "fa-code", title: "API Integration", desc: "Drop-in REST APIs to wire fraud checks into any existing system." },
  { icon: "fa-chart-pie", title: "Analytics Dashboard", desc: "Fraud trends, risk levels, and detection accuracy at a glance." },
];

export default function Features() {
  return (
    <section id="features" className="bg-[#050B1F] py-24">
      <div className="mx-auto max-w-7xl px-6">
        <RevealSection className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-extrabold text-white sm:text-4xl">Everything You Need to Stop Fraud</h2>
          <p className="mt-4 text-white/60">
            One platform covering detection, verification, investigation, and reporting — so nothing slips
            through.
          </p>
        </RevealSection>

        <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f, i) => (
            <RevealSection key={f.title} delay={(i % 4) * 60}>
              <div className="group h-full rounded-xl border border-white/10 bg-white/[0.03] p-5 transition hover:border-[#3B82F6]/40 hover:bg-white/[0.06]">
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-[#000F9A] to-[#3B82F6]">
                  <i className={`fa-solid ${f.icon} text-[15px] text-white`} />
                </div>
                <h3 className="text-[15px] font-bold text-white">{f.title}</h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-white/55">{f.desc}</p>
              </div>
            </RevealSection>
          ))}
        </div>
      </div>
    </section>
  );
}
