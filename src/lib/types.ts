export type View =
  | "overview"
  | "transactions"
  | "cases"
  | "rules"
  | "watchlist"
  | "reports"
  | "audit"
  | "identities"
  | "scam_scanner"
  | "security"
  | "trust_network";

export interface RiskFactor {
  code: string;
  label: string;
  weight: number;
}

export interface Transaction {
  id: string;
  customer: string;
  country: string;
  device: string;
  deviceIcon: string;
  ip: string;
  currencySymbol: string;
  amount: number;
  amountDisplay: string;
  riskScore: number;
  statusLabel: string;
  riskFactors: RiskFactor[];
  time: string;
  createdAt: number;
}

export interface RiskBucketMeta {
  label: "Low" | "Medium" | "High" | "Critical";
  color: string;
  bg: string;
}

export type CaseResolution = "confirmed_fraud" | "false_positive" | "resolved_legitimate";

export interface CaseRecord {
  txId: string;
  tx: Transaction;
  status: "new" | "investigating" | "resolved";
  resolution?: CaseResolution | null;
}

export type RuleType = "amount_threshold" | "country_risk" | "device_risk" | "velocity_count";

export interface Rule {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  ruleType: RuleType | null;
  config: Record<string, unknown> | null;
}

export interface Report {
  id: string;
  name: string;
  description: string;
}

export interface AuditLogEntry {
  id: number;
  eventType: string;
  userId: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  country: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

export interface CaseNote {
  id: number;
  txId: string;
  authorName: string;
  note: string;
  createdAt: string;
}

export interface CaseEvent {
  id: number;
  txId: string;
  eventType: string;
  actorName: string | null;
  detail: Record<string, unknown> | null;
  createdAt: string;
}

export interface LinkedActivity {
  matchType: "customer" | "device" | "ip";
  matchValue: string;
  transaction: Transaction;
}

export interface CaseDetail {
  case: CaseRecord;
  notes: CaseNote[];
  events: CaseEvent[];
  linkedActivity: LinkedActivity[];
}

export interface IdentitySummary {
  customer: string;
  transactionCount: number;
  avgRiskScore: number;
  maxRiskScore: number;
  lastSeen: string;
  matchedOn: "customer" | "device" | "ip";
}

export interface RelatedIdentity {
  customer: string;
  sharedVia: "device" | "ip";
  sharedValue: string;
  transactionCount: number;
  maxRiskScore: number;
}

export type WatchlistType = "blacklist" | "whitelist";
export type WatchlistEntryType = "customer" | "device" | "ip" | "phone" | "imei";

export interface WatchlistEntry {
  id: number;
  listType: WatchlistType;
  entryType: WatchlistEntryType;
  value: string;
  reason: string | null;
  createdByName: string | null;
  createdAt: string;
}

export interface IdentityProfile {
  customer: string;
  stats: {
    transactionCount: number;
    avgRiskScore: number;
    maxRiskScore: number;
    devices: string[];
    ips: string[];
    countries: string[];
  };
  transactions: Transaction[];
  cases: CaseRecord[];
  relatedIdentities: RelatedIdentity[];
}

// Session-only — never persisted. See src/lib/identityVerification.ts.
export interface IdentityVerificationResult {
  firstName: string | null;
  middleName: string | null;
  lastName: string | null;
  phone: string | null;
  email: string | null;
  dob: string | null;
  gender: string | null;
  stateOfOrigin: string | null;
  stateOfResidence: string | null;
  nationality: string | null;
  photo: string | null;
  reportId: string | null;
  status: string;
}

// --- Global Trust Passport network — the only PUBLIC data in this app -----

export type TrustSubjectType = "individual" | "business";

export interface TrustEvent {
  id: number;
  eventType: "passport_created" | "identity_verified" | "business_registered" | "report_disputed" | "report_resolved";
  detail: Record<string, unknown> | null;
  createdAt: string;
}

export type ScamReportType =
  | "phone"
  | "website"
  | "bank_account"
  | "social_profile"
  | "business"
  | "job_offer"
  | "investment_platform";

export type ScamReportStatus = "pending" | "published" | "rejected" | "disputed";

// Reporter identity is never included here — see the migration's RLS.
export interface ScamReport {
  id: string;
  reportType: ScamReportType;
  targetValue: string;
  description: string | null;
  country: string | null;
  status: ScamReportStatus;
  disputeStatement: string | null;
  disputedAt: string | null;
  createdAt: string;
}

export interface TrustPassport {
  id: string;
  subjectType: TrustSubjectType;
  displayName: string;
  publicSlug: string;
  identityVerified: boolean;
  identityVerifiedAt: string | null;
  businessRegistrationOnFile: boolean;
  createdAt: string;
}

export interface TrustPassportDetail {
  passport: TrustPassport;
  events: TrustEvent[];
  reports: ScamReport[];
  riskNarrative: string;
}

export interface TrustMapEntry {
  country: string;
  reportType: ScamReportType;
  count: number;
}
