"use client";

import { riskBucket } from "@/lib/mock";
import type { Transaction } from "@/lib/types";

interface Kpi {
  label: string;
  value: string;
  sub: string;
}

interface RiskRegion {
  name: string;
  count: number;
  pct: string;
  color: string;
}

interface RiskBucketDatum {
  label: string;
  color: string;
  count: number;
  pct: string;
}

interface OverviewViewProps {
  kpis: Kpi[];
  feedTransactions: Transaction[];
  liveOn: boolean;
  riskRegions: RiskRegion[];
  riskBuckets: RiskBucketDatum[];
  txCount: number;
}

const PANEL = "rounded-xl border border-ink-200 bg-white dark:border-white/10 dark:bg-ink-900";
const HEADING = "text-[15px] font-bold text-ink-900 dark:text-white";
const MUTED = "text-ink-500 dark:text-ink-400";

export default function OverviewView({
  kpis,
  feedTransactions,
  liveOn,
  riskRegions,
  riskBuckets,
  txCount,
}: OverviewViewProps) {
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-4">
      {/* One panel: the headline figures, then where that same traffic sits on the risk scale. */}
      <section className={PANEL} aria-label="Summary">
        <dl className="grid grid-cols-2 lg:grid-cols-4">
          {kpis.map((kpi) => (
            <div key={kpi.label} className="px-4 py-4 md:px-6 md:py-5">
              <dt className={`text-[13px] font-medium ${MUTED}`}>{kpi.label}</dt>
              <dd className="mt-1 text-2xl font-bold tabular-nums text-ink-900 md:text-[30px] dark:text-white">
                {kpi.value}
              </dd>
              <dd className={`text-[12px] ${MUTED}`}>{kpi.sub}</dd>
            </div>
          ))}
        </dl>

        <div className="border-t border-ink-200 px-4 py-4 md:px-6 dark:border-white/10">
          <div className="flex h-3 gap-0.5 overflow-hidden rounded-full bg-ink-100 dark:bg-white/10" aria-hidden>
            {riskBuckets.map((bucket) => (
              <div key={bucket.label} style={{ flexGrow: bucket.count, background: bucket.color }} />
            ))}
          </div>
          <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-1.5 text-[12.5px]">
            {riskBuckets.map((bucket) => (
              <li key={bucket.label} className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-[2px]" style={{ background: bucket.color }} />
                <span className="text-ink-700 dark:text-ink-200">{bucket.label} risk</span>
                <span className={`tabular-nums ${MUTED}`}>{bucket.count}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[1.7fr_1fr]">
        <section className={`${PANEL} overflow-hidden`}>
          <div className="flex items-center justify-between border-b border-ink-200 px-4 py-4 md:px-5 dark:border-white/10">
            <h2 className={HEADING}>Transaction feed</h2>
            <div className={`flex items-center gap-1.5 text-[12px] font-medium ${MUTED}`}>
              <span
                className={`h-[7px] w-[7px] rounded-full ${liveOn ? "animate-rm-pulse bg-success" : "bg-ink-400"}`}
              />
              {liveOn ? "Live" : "Paused"}
            </div>
          </div>
          <div className="max-h-[480px] overflow-y-auto">
            {feedTransactions.length === 0 && (
              <p className={`px-5 py-10 text-center text-[13px] ${MUTED}`}>
                {txCount === 0 ? "No transactions yet." : "Nothing to show."}
              </p>
            )}
            {feedTransactions.map((tx) => {
              const bucket = riskBucket(tx.riskScore);
              return (
                <div
                  key={tx.id}
                  className="animate-rm-fadein flex items-center gap-3 border-b border-ink-100 px-4 py-3 md:px-5 dark:border-white/5"
                >
                  <div className="hidden h-9 w-9 flex-none items-center justify-center rounded-full bg-ink-100 sm:flex dark:bg-white/10">
                    <i className={`${tx.deviceIcon} text-[13px] ${MUTED}`} aria-hidden />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[13.5px] font-semibold text-ink-900 dark:text-white">
                      {tx.customer}
                    </div>
                    <div className={`truncate text-[12px] ${MUTED}`}>
                      {tx.country}, {tx.device}, {tx.time}
                    </div>
                  </div>
                  <div className="flex flex-none flex-col items-end gap-1 sm:flex-row sm:items-center sm:gap-4">
                    <div className="text-[13.5px] font-bold tabular-nums text-ink-900 dark:text-white">
                      {tx.amountDisplay}
                    </div>
                    <div
                      className="whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-bold sm:min-w-[76px] sm:text-center"
                      style={{ background: bucket.bg, color: bucket.color }}
                      title={tx.riskFactors.map((f) => `${f.label} (+${f.weight})`).join("\n")}
                    >
                      {tx.statusLabel}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className={`${PANEL} p-5`}>
          <h2 className={`${HEADING} mb-4`}>Top risk regions</h2>
          <div className="flex flex-col gap-3">
            {riskRegions.map((region) => (
              <div key={region.name}>
                <div className="mb-1.5 flex justify-between gap-3 text-[12.5px]">
                  <span className="font-semibold text-ink-700 dark:text-ink-200">{region.name}</span>
                  <span className={`tabular-nums ${MUTED}`}>{region.count} flagged</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-ink-100 dark:bg-white/10">
                  <div className="h-full rounded-full" style={{ width: region.pct, background: region.color }} />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
