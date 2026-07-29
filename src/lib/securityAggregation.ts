import type { AuditLogEntry } from "./types";

export interface SecuritySummary {
  failedLogins: number;
  lockouts: number;
  newDeviceLogins: number;
  newCountryLogins: number;
  topIps: { ip: string; count: number }[];
}

const SECURITY_EVENT_TYPES = new Set([
  "login_failed",
  "account_lockout",
  "new_device_login",
  "new_country_login",
]);

export function isSecurityEvent(eventType: string): boolean {
  return SECURITY_EVENT_TYPES.has(eventType);
}

/** Aggregates the security-relevant subset of audit log entries — no new data, just a different view over what /api/audit-logs already returns. */
export function summarizeSecurityEvents(entries: AuditLogEntry[]): SecuritySummary {
  const security = entries.filter((e) => isSecurityEvent(e.eventType));

  const ipCounts = new Map<string, number>();
  for (const e of security) {
    if (!e.ipAddress) continue;
    ipCounts.set(e.ipAddress, (ipCounts.get(e.ipAddress) ?? 0) + 1);
  }
  const topIps = Array.from(ipCounts.entries())
    .map(([ip, count]) => ({ ip, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return {
    failedLogins: security.filter((e) => e.eventType === "login_failed").length,
    lockouts: security.filter((e) => e.eventType === "account_lockout").length,
    newDeviceLogins: security.filter((e) => e.eventType === "new_device_login").length,
    newCountryLogins: security.filter((e) => e.eventType === "new_country_login").length,
    topIps,
  };
}
