import type {
  AuditLogEntry,
  CaseDetail,
  CaseNote,
  CaseRecord,
  CaseResolution,
  IdentityProfile,
  IdentitySummary,
  IdentityVerificationResult,
  Report,
  Rule,
  RuleType,
  ScamReportType,
  Transaction,
  TrustMapEntry,
  TrustPassportDetail,
  TrustSubjectType,
  WatchlistEntry,
  WatchlistEntryType,
  WatchlistType,
} from "./types";

interface BootstrapResponse {
  transactions: Transaction[];
  cases: CaseRecord[];
  rules: Rule[];
}

interface SimulateResponse {
  transaction: Transaction;
  case: CaseRecord | null;
}

async function json<T>(res: Response): Promise<T> {
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json() as Promise<T>;
}

export function getBootstrap(): Promise<BootstrapResponse> {
  return fetch("/api/bootstrap").then((res) => json<BootstrapResponse>(res));
}

export function simulateTransaction(): Promise<SimulateResponse> {
  return fetch("/api/transactions/simulate", { method: "POST" }).then((res) =>
    json<SimulateResponse>(res)
  );
}

export function advanceCase(
  txId: string,
  resolution?: CaseResolution
): Promise<{ txId: string; status: CaseRecord["status"]; resolution: CaseResolution | null }> {
  return fetch(`/api/cases/${encodeURIComponent(txId)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ resolution }),
  }).then((res) => json<{ txId: string; status: CaseRecord["status"]; resolution: CaseResolution | null }>(res));
}

export function getCaseDetail(txId: string): Promise<CaseDetail> {
  return fetch(`/api/cases/${encodeURIComponent(txId)}`).then((res) => json<CaseDetail>(res));
}

export function addCaseNote(txId: string, note: string): Promise<{ note: CaseNote }> {
  return fetch(`/api/cases/${encodeURIComponent(txId)}/notes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ note }),
  }).then((res) => json<{ note: CaseNote }>(res));
}

export function toggleRule(id: string, enabled: boolean): Promise<{ rule: Rule }> {
  return fetch(`/api/rules/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ enabled }),
  }).then((res) => json<{ rule: Rule }>(res));
}

export function updateRule(
  id: string,
  fields: { name?: string; description?: string; ruleType?: RuleType; config?: Record<string, unknown> }
): Promise<{ rule: Rule }> {
  return fetch(`/api/rules/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(fields),
  }).then((res) => json<{ rule: Rule }>(res));
}

export function createRule(fields: {
  name: string;
  description: string;
  ruleType: RuleType;
  config: Record<string, unknown>;
}): Promise<{ rule: Rule }> {
  return fetch("/api/rules", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(fields),
  }).then((res) => json<{ rule: Rule }>(res));
}

export function exportReport(id: string): Promise<{ report: Report; exportedAt: string; filename: string; csv: string }> {
  return fetch(`/api/reports/${encodeURIComponent(id)}/export`, { method: "POST" }).then((res) =>
    json<{ report: Report; exportedAt: string; filename: string; csv: string }>(res)
  );
}

export function getAuditLogs(): Promise<{ entries: AuditLogEntry[] }> {
  return fetch("/api/audit-logs").then((res) => json<{ entries: AuditLogEntry[] }>(res));
}

export function searchIdentities(q: string): Promise<{ results: IdentitySummary[] }> {
  return fetch(`/api/identities/search?q=${encodeURIComponent(q)}`).then((res) =>
    json<{ results: IdentitySummary[] }>(res)
  );
}

export function getIdentityProfile(customer: string): Promise<{ profile: IdentityProfile }> {
  return fetch(`/api/identities/${encodeURIComponent(customer)}`).then((res) =>
    json<{ profile: IdentityProfile }>(res)
  );
}

export function verifyIdentity(nin: string, consent: boolean): Promise<{ result: IdentityVerificationResult }> {
  return fetch("/api/identities/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nin, consent }),
  }).then((res) => json<{ result: IdentityVerificationResult }>(res));
}

export function getWatchlist(): Promise<{ entries: WatchlistEntry[] }> {
  return fetch("/api/watchlist").then((res) => json<{ entries: WatchlistEntry[] }>(res));
}

export function addWatchlistEntry(fields: {
  listType: WatchlistType;
  entryType: WatchlistEntryType;
  value: string;
  reason?: string;
}): Promise<{ entry: WatchlistEntry }> {
  return fetch("/api/watchlist", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(fields),
  }).then((res) => json<{ entry: WatchlistEntry }>(res));
}

export function removeWatchlistEntry(id: number): Promise<{ ok: true }> {
  return fetch(`/api/watchlist/${id}`, { method: "DELETE" }).then((res) => json<{ ok: true }>(res));
}

export function getMyTrustPassport(): Promise<{ publicSlug: string | null }> {
  return fetch("/api/trust/passports/me").then((res) => json<{ publicSlug: string | null }>(res));
}

export function claimTrustPassport(fields: {
  subjectType: TrustSubjectType;
  displayName: string;
}): Promise<{ publicSlug: string }> {
  return fetch("/api/trust/passports", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(fields),
  }).then((res) => json<{ publicSlug: string }>(res));
}

export function getTrustPassport(slug: string): Promise<TrustPassportDetail> {
  return fetch(`/api/trust/passports/${encodeURIComponent(slug)}`).then((res) => json<TrustPassportDetail>(res));
}

export function linkIdentityVerificationToPassport(slug: string): Promise<{ ok: true }> {
  return fetch(`/api/trust/passports/${encodeURIComponent(slug)}/link-verification`, { method: "POST" }).then(
    (res) => json<{ ok: true }>(res)
  );
}

export function submitScamReport(fields: {
  reportType: ScamReportType;
  targetValue: string;
  description?: string;
  country?: string;
}): Promise<{ id: string; status: string }> {
  return fetch("/api/trust/reports", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(fields),
  }).then((res) => json<{ id: string; status: string }>(res));
}

export function disputeScamReport(id: string, statement: string): Promise<{ ok: true }> {
  return fetch(`/api/trust/reports/${encodeURIComponent(id)}/dispute`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ statement }),
  }).then((res) => json<{ ok: true }>(res));
}

export function getTrustMap(): Promise<{ entries: TrustMapEntry[] }> {
  return fetch("/api/trust/map").then((res) => json<{ entries: TrustMapEntry[] }>(res));
}
