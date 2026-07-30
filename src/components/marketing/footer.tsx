import Link from "next/link";

const COLUMNS = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "#features" },
      { label: "How it works", href: "#how-it-works" },
      { label: "Pricing", href: "#pricing" },
      { label: "Security", href: "#security" },
    ],
  },
  {
    title: "Solutions",
    links: [
      { label: "Industries", href: "#industries" },
      { label: "Banking", href: "#industries" },
      { label: "Fintech", href: "#industries" },
      { label: "E-commerce", href: "#industries" },
    ],
  },
  {
    title: "Developers",
    links: [
      { label: "API", href: "#features" },
      { label: "Documentation", href: "mailto:support@fraudshield.ai" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Contact", href: "mailto:hello@fraudshield.ai" },
      { label: "Sign in", href: "/auth/sign-in" },
      { label: "Get started", href: "/auth/sign-up" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#050B1F] pb-10 pt-16">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h4 className="mb-4 text-xs font-bold uppercase tracking-wide text-white/40">{col.title}</h4>
              <ul className="flex flex-col gap-2.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="text-[13.5px] text-white/60 transition hover:text-white">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 sm:flex-row">
          <div className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element -- small static brand mark */}
            <img src="/logo.png" alt="" className="h-6 w-6 rounded-md" />
            <span className="text-sm font-bold text-white/70">
              FraudShield <span className="text-[#FF9300]">AI</span>
            </span>
          </div>
          <p className="text-xs text-white/40">© {new Date().getFullYear()} FraudShield AI. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
