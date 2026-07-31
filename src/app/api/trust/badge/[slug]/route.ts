import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Public embeddable badge: <img src="/api/trust/badge/SLUG"> — no iframe/JS
// needed for the embedder. Shows only what we compute ourselves (identity/
// business verification status, scam-report status); deliberately omits
// "domain age"/"security scan" from the original spec since those need a
// WHOIS/scanning vendor that isn't wired up.
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: passport } = await supabase
    .from("fraudshield_trust_passports")
    .select("id, identity_verified, business_registration_on_file")
    .eq("public_slug", slug)
    .maybeSingle();

  if (!passport) {
    return new NextResponse(renderBadge("Not Found", "#6B7280"), {
      headers: { "Content-Type": "image/svg+xml", "Cache-Control": "no-store" },
    });
  }

  const { count: publishedReports } = await supabase
    .from("fraudshield_scam_reports")
    .select("id", { count: "exact", head: true })
    .eq("target_passport_id", passport.id)
    .eq("status", "published");

  let label: string;
  let color: string;
  if ((publishedReports ?? 0) > 0) {
    label = "Reports on File";
    color = "#EF4444";
  } else if (passport.identity_verified) {
    label = "Identity Verified";
    color = "#22C55E";
  } else if (passport.business_registration_on_file) {
    label = "Registration on File";
    color = "#EAB308";
  } else {
    label = "Unverified";
    color = "#6B7280";
  }

  return new NextResponse(renderBadge(label, color), {
    headers: { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=1800" },
  });
}

function renderBadge(label: string, color: string): string {
  const width = 40 + label.length * 7;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="20">
    <rect width="60" height="20" fill="#1F2937"/>
    <rect x="60" width="${width - 60}" height="20" fill="${color}"/>
    <text x="8" y="14" font-family="sans-serif" font-size="11" fill="#ffffff">FraudShield</text>
    <text x="68" y="14" font-family="sans-serif" font-size="11" fill="#ffffff">${label}</text>
  </svg>`;
}
