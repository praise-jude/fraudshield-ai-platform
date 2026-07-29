import { NextResponse } from "next/server";
import { requireRole, isAuthedUser } from "@/lib/authGuard";
import { createClient } from "@/lib/supabase/server";
import { assembleTransaction, generateRawTransaction, scoreTransaction } from "@/lib/mock";
import { transactionToRow, rowToRule, rowToWatchlistEntry, type RuleRow, type WatchlistRow } from "@/lib/rows";
import type { CaseRecord } from "@/lib/types";

export async function POST() {
  const authed = await requireRole("simulate:transactions");
  if (!isAuthedUser(authed)) return authed;
  const { orgId } = authed;

  const supabase = await createClient();
  const raw = generateRawTransaction();

  const [{ data: ruleRows }, { count: recentCount }, { data: watchlistRows }] = await Promise.all([
    supabase.from("fraudshield_rules").select("*").eq("org_id", orgId).eq("enabled", true),
    supabase
      .from("fraudshield_transactions")
      .select("id", { count: "exact", head: true })
      .eq("org_id", orgId)
      .eq("customer", raw.customer)
      .gte("created_at", new Date(Date.now() - 2 * 60 * 1000).toISOString()),
    supabase.from("fraudshield_watchlist").select("*").eq("org_id", orgId),
  ]);

  const rules = ((ruleRows as RuleRow[] | null) ?? []).map(rowToRule);
  const watchlist = ((watchlistRows as WatchlistRow[] | null) ?? []).map(rowToWatchlistEntry);
  const scored = scoreTransaction(raw, rules, (recentCount ?? 0) + 1, watchlist);
  const transaction = assembleTransaction(raw, scored);

  const { error: txError } = await supabase
    .from("fraudshield_transactions")
    .insert(transactionToRow(transaction, orgId));
  if (txError) {
    console.error("insert transaction failed", txError);
    return NextResponse.json({ error: "Failed to record transaction" }, { status: 500 });
  }

  let caseRecord: CaseRecord | null = null;
  if (transaction.riskScore > 60) {
    const { error: caseError } = await supabase
      .from("fraudshield_cases")
      .insert({ tx_id: transaction.id, status: "new", org_id: orgId });
    if (!caseError) {
      caseRecord = { txId: transaction.id, tx: transaction, status: "new" };
      await supabase.from("fraudshield_case_events").insert({
        tx_id: transaction.id,
        org_id: orgId,
        event_type: "case_created",
        actor_name: "System",
        detail: { riskScore: transaction.riskScore },
      });
      // Best-effort push fan-out — never lets a notification failure affect
      // the transaction/case that was already successfully recorded above.
      notifyOrgOfNewCase(supabase, transaction).catch((err) => console.error("push notify failed", err));
    }
  }

  return NextResponse.json({ transaction, case: caseRecord });
}

async function notifyOrgOfNewCase(
  supabase: Awaited<ReturnType<typeof createClient>>,
  transaction: { id: string; customer: string; riskScore: number; amountDisplay: string }
) {
  const { data: tokens } = await supabase.rpc("fraudshield_org_push_tokens");
  const pushTokens = ((tokens as { expo_push_token: string }[] | null) ?? []).map((t) => t.expo_push_token);
  if (pushTokens.length === 0) return;

  await fetch("https://exp.host/--/api/v2/push/send", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(
      pushTokens.map((to) => ({
        to,
        title: "New fraud case opened",
        body: `${transaction.customer} · ${transaction.amountDisplay} · risk ${transaction.riskScore}`,
        data: { txId: transaction.id },
      }))
    ),
  });
}
