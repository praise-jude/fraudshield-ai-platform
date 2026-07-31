import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { TrustMapEntry } from "@/lib/types";

// Public, unauthenticated. Real aggregation over published reports only —
// starts empty/sparse since there's no real report history yet. Not seeded
// with fake numbers.
export async function GET() {
  const supabase = await createClient();

  const { data: rows, error } = await supabase
    .from("fraudshield_scam_reports")
    .select("country, report_type")
    .eq("status", "published")
    .not("country", "is", null);

  if (error) {
    return NextResponse.json({ error: "Could not load fraud map" }, { status: 500 });
  }

  const counts = new Map<string, TrustMapEntry>();
  for (const row of rows ?? []) {
    const key = `${row.country}::${row.report_type}`;
    const existing = counts.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      counts.set(key, { country: row.country as string, reportType: row.report_type, count: 1 });
    }
  }

  const entries = Array.from(counts.values()).sort((a, b) => b.count - a.count);
  return NextResponse.json({ entries });
}
