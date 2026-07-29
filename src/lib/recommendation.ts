import type { RiskFactor } from "./types";

export interface RiskAssessment {
  confidence: number;
  actions: string[];
}

/**
 * Turns a transaction/case's risk factors into an explainable confidence +
 * recommendation. Confidence is an honest heuristic — more corroborating
 * factors raise it — not a claim of real ML confidence, same spirit as
 * riskBucket()'s score thresholds in mock.ts.
 */
export function getRecommendation(riskFactors: RiskFactor[], score: number): RiskAssessment {
  const confidence = Math.min(99, 55 + riskFactors.length * 9);

  const actions: string[] = [];
  if (score > 80) {
    actions.push("Freeze account", "Require additional verification", "Notify compliance team");
  } else if (score > 60) {
    actions.push("Manual review recommended", "Monitor for further activity");
  } else {
    actions.push("Monitor — no action needed");
  }

  return { confidence, actions };
}
