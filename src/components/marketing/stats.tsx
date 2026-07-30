import RevealSection from "./reveal-section";
import AnimatedCounter from "./animated-counter";

const STATS = [
  { value: 100, suffix: "ms", prefix: "<", label: "Target Detection Time" },
  { value: 8, suffix: "", label: "Configurable Roles" },
  { value: 24, suffix: "/7", label: "Continuous Monitoring" },
  { value: 100, suffix: "%", label: "Explainable Decisions" },
];

export default function Stats() {
  return (
    <section className="bg-gradient-to-b from-[#050B1F] to-[#0B1230] py-20">
      <div className="mx-auto max-w-6xl px-6">
        <RevealSection>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {STATS.map((s) => (
              <div key={s.label} className="text-center">
                <div className="text-3xl font-extrabold text-white sm:text-4xl">
                  <AnimatedCounter value={s.value} suffix={s.suffix} prefix={s.prefix ?? ""} />
                </div>
                <div className="mt-2 text-[12.5px] font-medium text-white/50">{s.label}</div>
              </div>
            ))}
          </div>
        </RevealSection>
      </div>
    </section>
  );
}
