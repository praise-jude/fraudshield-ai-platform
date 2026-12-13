import { NextResponse } from "next/server";
import { requireRole, isAuthedUser } from "@/lib/authGuard";
import { createClient } from "@/lib/supabase/server";
import { REPORT_DEFS } from "@/lib/mock";
import { REPORT_SCOPE, toCsv } from "@/lib/reportCsv";

const ROW_LIMIT = 1000;

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const authed = await requireRole("export:reports");
  if (!isAuthedUser(authed)) return authed;
  const { orgId } = authed;

  const { id } = await params;
  const report = REPORT_DEFS.find((r) => r.id === id);
  const scope = REPORT_SCOPE[id];

  if (!report || !scope) {
    return NextResponse.json({ error: "Unknown report" }, { status: 404 });
  }

  const exportedAt = new Date().toISOString();
  const since = new Date(Date.now() - scope.days * 24 * 60 * 60 * 1000).toISOString();
  const supabase = await createClient();

  const { data: txRows, error: txError } = await supabase
    .from("fraudshield_transactions")
    .select("id, created_at, customer, country, device, ip, currency_symbol, amount, risk_score, status_label")
    .eq("org_id", orgId)
    .gte("created_at", since)
    .gte("risk_score", scope.minScore)
    .order("created_at", { ascending: false })
    .limit(ROW_LIMIT);

  if (txError) {
    return NextResponse.json({ error: "Failed to build report" }, { status: 500 });
  }
  const transactions = txRows ?? [];

  const header = [
    [report.name],
    [`Last ${scope.days} day(s), generated ${exportedAt}`],
    ["Contains simulated transactions, not real payments."],
    ...(transactions.length === ROW_LIMIT ? [[`Limited to the newest ${ROW_LIMIT} transactions.`]] : []),
    [],
  ];
  let body: (string | number | null)[][];

  if (id === "rep4") {
    const { data: caseRows, error: caseError } = await supabase
      .from("fraudshield_cases")
      .select("tx_id, status, resolution")
      .eq("org_id", orgId);
    if (caseError) {
      return NextResponse.json({ error: "Failed to build report" }, { status: 500 });
    }
    const cases = new Map((caseRows ?? []).map((c) => [c.tx_id, c]));
    body = [
      ["Date", "Customer", "Amount", "Currency", "Risk score", "Case status", "Resolution"],
      ...transactions
        .filter((t) => cases.has(t.id))
        .map((t) => [t.created_at, t.customer, t.amount, t.currency_symbol, t.risk_score, cases.get(t.id)!.status, cases.get(t.id)!.resolution]),
    ];
  } else if (id === "rep6") {
    const blocked = transactions.filter((t) => t.risk_score > 80);
    body = [
      ["Measure", "Value"],
      ["Transactions", transactions.length],
      ["Low or medium risk", transactions.filter((t) => t.risk_score <= 60).length],
      ["High risk", transactions.filter((t) => t.risk_score > 60 && t.risk_score <= 80).length],
      ["Blocked (critical)", blocked.length],
    ];
  } else {
    body = [
      ["Date", "Customer", "Country", "Device", "IP", "Amount", "Currency", "Risk score", "Status"],
      ...transactions.map((t) => [t.created_at, t.customer, t.country, t.device, t.ip, t.amount, t.currency_symbol, t.risk_score, t.status_label]),
    ];
  }

  const { error } = await supabase.from("fraudshield_report_exports").insert({
    org_id: orgId,
    report_id: report.id,
    report_name: report.name,
    exported_at: exportedAt,
  });

  if (error) {
    return NextResponse.json({ error: "Failed to log export" }, { status: 500 });
  }

  return NextResponse.json({
    report,
    exportedAt,
    filename: `${report.name.toLowerCase().replace(/\s+/g, "-")}-${exportedAt.slice(0, 10)}.csv`,
    csv: toCsv([...header, ...body]),
  });
}
