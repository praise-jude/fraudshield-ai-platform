import Link from "next/link";
import RevealSection from "./reveal-section";

export default function FinalCta() {
  return (
    <section className="relative overflow-hidden bg-[#050B1F] py-24">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[400px] w-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#000F9A]/30 blur-[120px]" />
      <RevealSection className="relative mx-auto max-w-2xl px-6 text-center">
        <h2 className="text-3xl font-extrabold text-white sm:text-4xl">Protect Your Business from Fraud Today</h2>
        <p className="mt-4 text-white/60">
          Join organizations using AI to detect fraud in real time and protect customers, transactions, and
          revenue.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/auth/sign-up"
            className="w-full rounded-lg bg-[#FF9300] px-7 py-3.5 text-center text-[15px] font-bold text-[#050B1F] shadow-[0_0_30px_rgba(255,147,0,0.4)] transition hover:bg-[#ffa733] sm:w-auto"
          >
            Start Free
          </Link>
          <a
            href="mailto:sales@fraudshield.ai"
            className="w-full rounded-lg border border-white/15 bg-white/5 px-7 py-3.5 text-center text-[15px] font-semibold text-white backdrop-blur transition hover:bg-white/10 sm:w-auto"
          >
            Talk to Sales
          </a>
        </div>
      </RevealSection>
    </section>
  );
}
