"use client";

import { useState } from "react";
import Link from "next/link";

const NAV_LINKS = [
  { href: "#features", label: "Features" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#industries", label: "Industries" },
  { href: "#pricing", label: "Pricing" },
  { href: "#faq", label: "FAQ" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#050B1F]/80 backdrop-blur-lg">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element -- small static brand mark */}
          <img src="/logo.png" alt="" className="h-8 w-8 rounded-lg" />
          <span className="text-[17px] font-extrabold text-white">
            FraudShield <span className="text-[#FF9300]">AI</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href} className="text-sm font-medium text-white/70 transition hover:text-white">
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link href="/auth/sign-in" className="text-sm font-semibold text-white/80 transition hover:text-white">
            Sign in
          </Link>
          <Link
            href="/auth/sign-up"
            className="rounded-lg bg-[#FF9300] px-4 py-2 text-sm font-bold text-[#050B1F] shadow-[0_0_20px_rgba(255,147,0,0.35)] transition hover:bg-[#ffa733]"
          >
            Start Free
          </Link>
        </div>

        <button
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
          className="text-white md:hidden"
        >
          <i className={`fa-solid ${open ? "fa-xmark" : "fa-bars"} text-xl`} />
        </button>
      </div>

      {open && (
        <div className="border-t border-white/10 bg-[#050B1F] px-6 py-4 md:hidden">
          <nav className="flex flex-col gap-4">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="text-sm font-medium text-white/70"
              >
                {link.label}
              </a>
            ))}
            <div className="mt-2 flex flex-col gap-3 border-t border-white/10 pt-4">
              <Link href="/auth/sign-in" className="text-sm font-semibold text-white/80">
                Sign in
              </Link>
              <Link
                href="/auth/sign-up"
                className="rounded-lg bg-[#FF9300] px-4 py-2.5 text-center text-sm font-bold text-[#050B1F]"
              >
                Start Free
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
