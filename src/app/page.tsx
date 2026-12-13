import type { Metadata } from "next";
import Navbar from "@/components/marketing/navbar";
import Hero from "@/components/marketing/hero";
import TrustBar from "@/components/marketing/trust-bar";
import Features from "@/components/marketing/features";
import HowItWorks from "@/components/marketing/how-it-works";
import AiEngine from "@/components/marketing/ai-engine";
import DashboardPreview from "@/components/marketing/dashboard-preview";
import Industries from "@/components/marketing/industries";
import Comparison from "@/components/marketing/comparison";
import Stats from "@/components/marketing/stats";
import SecurityPractices from "@/components/marketing/security-practices";
import PricingPreview from "@/components/marketing/pricing-preview";
import Faq from "@/components/marketing/faq";
import FinalCta from "@/components/marketing/final-cta";
import Footer from "@/components/marketing/footer";
import { SITE_URL } from "@/lib/site";

const ORGANIZATION = {
  "@type": "Organization",
  name: "Royalman Digital Concepts",
  url: "https://royalmancloud.com",
  logo: `${SITE_URL}/logo.png`,
};

const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "FraudShield AI",
  url: SITE_URL,
  applicationCategory: "SecurityApplication",
  operatingSystem: "Web",
  description: "Fraud monitoring, risk scoring and case management, with a free scam message checker.",
  publisher: ORGANIZATION,
};

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  title: "FraudShield AI — Stop Fraud Before It Happens",
  description:
    "FraudShield AI continuously monitors transactions, identities, accounts, and user behavior in real time to detect suspicious activity before fraud causes damage.",
  openGraph: {
    title: "FraudShield AI — Stop Fraud Before It Happens",
    description:
      "Real-time AI fraud detection, risk scoring, identity verification, and case management for banks, fintechs, and e-commerce.",
    type: "website",
    url: "/",
    siteName: "FraudShield AI",
  },
  twitter: {
    card: "summary_large_image",
    title: "FraudShield AI — Stop Fraud Before It Happens",
    description:
      "Real-time AI fraud detection, risk scoring, identity verification, and case management for banks, fintechs, and e-commerce.",
  },
};

// Signed-in visitors are sent to /dashboard by src/proxy.ts.
export default function LandingPage() {
  return (
    <div className="bg-navy-950">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }} />
      <Navbar />
      <Hero />
      <TrustBar />
      <Features />
      <HowItWorks />
      <AiEngine />
      <DashboardPreview />
      <Industries />
      <Comparison />
      <Stats />
      <SecurityPractices />
      <PricingPreview />
      <Faq />
      <FinalCta />
      <Footer />
    </div>
  );
}
