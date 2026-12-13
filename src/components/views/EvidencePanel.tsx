import { riskBucket } from "@/lib/mock";
import { getRecommendation } from "@/lib/recommendation";
import type { RiskFactor } from "@/lib/types";

interface EvidencePanelProps {
  riskScore: number;
  riskFactors: RiskFactor[];
}

export default function EvidencePanel({ riskScore, riskFactors }: EvidencePanelProps) {
  const bucket = riskBucket(riskScore);
  const { confidence, actions } = getRecommendation(riskFactors, riskScore);

  return (
    <div className="flex flex-col gap-4 rounded-lg border border-ink-200 bg-ink-50 p-4 dark:border-white/10 dark:bg-white/5">
      <div className="flex items-center gap-6">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wide text-ink-500">Risk Score</div>
          <div className="text-[22px] font-extrabold" style={{ color: bucket.color }}>
            {riskScore}
          </div>
        </div>
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wide text-ink-500">Confidence</div>
          <div className="text-[22px] font-extrabold text-ink-800 dark:text-white">{confidence}%</div>
        </div>
      </div>

      <div>
        <div className="mb-2 text-[11px] font-bold uppercase tracking-wide text-ink-500">Evidence</div>
        {riskFactors.length === 0 ? (
          <p className="text-[13px] text-ink-400">No risk factors triggered.</p>
        ) : (
          <div className="flex flex-col gap-1.5">
            {riskFactors.map((f) => (
              <div key={f.code} className="flex items-center gap-2 text-[13px] text-ink-800 dark:text-white/90">
                <i className="fa-solid fa-check text-[11px]" style={{ color: bucket.color }} />
                {f.label} <span className="text-ink-400">(+{f.weight})</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <div className="mb-2 text-[11px] font-bold uppercase tracking-wide text-ink-500">Recommendation</div>
        <div className="flex flex-col gap-1.5">
          {actions.map((action) => (
            <div key={action} className="flex items-center gap-2 text-[13px] text-ink-800 dark:text-white/90">
              <i className="fa-solid fa-arrow-right text-[11px] text-ink-400" />
              {action}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
