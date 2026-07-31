// Deterministic, template-generated explanation from real signals — same
// honest pattern as getRecommendation() in recommendation.ts. Explicitly
// NOT an LLM-written explanation (no LLM vendor wired up yet).
export function buildTrustNarrative(params: {
  identityVerified: boolean;
  businessRegistrationOnFile: boolean;
  publishedReportCount: number;
  disputedReportCount: number;
  accountAgeDays: number;
}): string {
  const { identityVerified, businessRegistrationOnFile, publishedReportCount, disputedReportCount, accountAgeDays } =
    params;

  const parts: string[] = [];

  parts.push(
    identityVerified
      ? "Identity has been verified through a government-ID lookup."
      : "Identity has not been verified yet."
  );

  if (businessRegistrationOnFile) {
    parts.push("A business registration number is on file (not independently verified against a registry).");
  }

  parts.push(
    accountAgeDays >= 365
      ? `This passport has been active for over a year (${accountAgeDays} days).`
      : `This passport was created ${accountAgeDays} day${accountAgeDays === 1 ? "" : "s"} ago — still building history.`
  );

  if (publishedReportCount === 0) {
    parts.push("No corroborated scam reports found.");
  } else {
    parts.push(
      `${publishedReportCount} corroborated scam report${publishedReportCount === 1 ? "" : "s"} on record` +
        (disputedReportCount > 0 ? `, ${disputedReportCount} of which ${disputedReportCount === 1 ? "is" : "are"} disputed.` : ".")
    );
  }

  return parts.join(" ");
}
