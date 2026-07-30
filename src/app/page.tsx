import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Navbar from "@/components/marketing/navbar";
import Hero from "@/components/marketing/hero";
import TrustBar from "@/components/marketing/trust-bar";
import Features from "@/components/marketing/features";
import HowItWorks from "@/components/marketing/how-it-works";
import AiEngine from "@/components/marketing/ai-engine";
import DashboardPreview from "@/components/marketing/dashboard-preview";
import Industries from "@/components/marketing/industries";
import Comparison from "@/components/marketing/comparison";
import Testimonials from "@/components/marketing/testimonials";
import Stats from "@/components/marketing/stats";
import SecurityPractices from "@/components/marketing/security-practices";
import PricingPreview from "@/components/marketing/pricing-preview";
import Faq from "@/components/marketing/faq";
import FinalCta from "@/components/marketing/final-cta";
import Footer from "@/components/marketing/footer";

export const metadata: Metadata = {
  title: "FraudShield AI — Stop Fraud Before It Happens",
  description:
    "FraudShield AI continuously monitors transactions, identities, accounts, and user behavior in real time to detect suspicious activity before fraud causes damage.",
  openGraph: {
    title: "FraudShield AI — Stop Fraud Before It Happens",
    description:
      "Real-time AI fraud detection, risk scoring, identity verification, and case management for banks, fintechs, and e-commerce.",
    type: "website",
    siteName: "FraudShield AI",
  },
  twitter: {
    card: "summary_large_image",
    title: "FraudShield AI — Stop Fraud Before It Happens",
    description:
      "Real-time AI fraud detection, risk scoring, identity verification, and case management for banks, fintechs, and e-commerce.",
  },
};

export default async function LandingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/dashboard");
  }

  return (
    <div className="bg-[#050B1F]">
      <Navbar />
      <Hero />
      <TrustBar />
      <Features />
      <HowItWorks />
      <AiEngine />
      <DashboardPreview />
      <Industries />
      <Comparison />
      <Testimonials />
      <Stats />
      <SecurityPractices />
      <PricingPreview />
      <Faq />
      <FinalCta />
      <Footer />
    </div>
  );
}
