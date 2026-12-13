"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import Toast from "@/components/Toast";
import OverviewView from "@/components/views/OverviewView";
import TransactionsView from "@/components/views/TransactionsView";
import CasesView from "@/components/views/CasesView";
import RulesView from "@/components/views/RulesView";
import ReportsView from "@/components/views/ReportsView";
import AuditLogView from "@/components/views/AuditLogView";
import SecurityCenterView from "@/components/views/SecurityCenterView";
import IdentitySearchView from "@/components/views/IdentitySearchView";
import IdentityProfilePanel from "@/components/views/IdentityProfilePanel";
import WatchlistView from "@/components/views/WatchlistView";
import ScamMessageAnalyzerView from "@/components/views/ScamMessageAnalyzerView";
import TrustNetworkView from "@/components/views/TrustNetworkView";
import {
  addWatchlistEntry,
  advanceCase,
  createRule,
  exportReport,
  getAuditLogs,
  getBootstrap,
  getWatchlist,
  removeWatchlistEntry,
  simulateTransaction,
  toggleRule,
  updateRule,
} from "@/lib/apiClient";
import { NAV_DEFS, REPORT_DEFS, riskBucket } from "@/lib/mock";
import { hasPermission, type Role } from "@/lib/permissions";
import type {
  AuditLogEntry,
  CaseRecord,
  CaseResolution,
  Report,
  Rule,
  RuleType,
  Transaction,
  View,
  WatchlistEntry,
  WatchlistEntryType,
  WatchlistType,
} from "@/lib/types";

interface DashboardClientProps {
  role: Role;
  userName: string;
  userInitials: string;
  isPlatformAdmin?: boolean;
}

const VIEW_TITLES: Record<View, string> = {
  overview: "Overview",
  transactions: "Transactions",
  cases: "Case Management",
  rules: "Rules Engine",
  watchlist: "Blacklist / Whitelist",
  reports: "Reports",
  audit: "Audit Log",
  identities: "Identity Search",
  scam_scanner: "Scam Message Analyzer",
  security: "Security Center",
  trust_network: "Trust Network",
};

export default function DashboardClient({ role, userName, userInitials, isPlatformAdmin }: DashboardClientProps) {
  const visibleNav = useMemo(() => NAV_DEFS.filter((item) => hasPermission(role, item.permission)), [role]);
  const canSimulate = hasPermission(role, "simulate:transactions");
  const canViewIdentities = hasPermission(role, "view:identities");
  const canVerifyIdentity = hasPermission(role, "verify:identity");
  const canClaimBusinessPassport = role === "owner" || role === "administrator";
  const canManageWatchlist = hasPermission(role, "manage:watchlist");

  const [activeView, setActiveView] = useState<View>((visibleNav[0]?.id as View) ?? "overview");
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [cases, setCases] = useState<CaseRecord[]>([]);
  const [rules, setRules] = useState<Rule[]>([]);
  const [auditEntries, setAuditEntries] = useState<AuditLogEntry[]>([]);
  const [auditLoading, setAuditLoading] = useState(false);
  const [watchlist, setWatchlist] = useState<WatchlistEntry[]>([]);
  const [txSearch, setTxSearch] = useState("");
  const [txRiskFilter, setTxRiskFilter] = useState("all");
  const [liveOn, setLiveOn] = useState(canSimulate);
  const [toast, setToast] = useState({ message: "", error: false });
  const [openIdentity, setOpenIdentity] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const liveOnRef = useRef(liveOn);
  liveOnRef.current = liveOn;
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const showToast = useCallback((message: string, error = false) => {
    clearTimeout(toastTimer.current);
    setToast({ message, error });
    toastTimer.current = setTimeout(() => setToast({ message: "", error: false }), error ? 5000 : 2400);
  }, []);

  const showError = useCallback((what: string) => showToast(`Couldn't ${what}. Please try again.`, true), [showToast]);

  useEffect(() => {
    let cancelled = false;
    getBootstrap()
      .then((data) => {
        if (cancelled) return;
        setTransactions(data.transactions);
        setCases(data.cases);
        setRules(data.rules);
      })
      .catch(() => {
        if (!cancelled) showError("load your data");
      });
    return () => {
      cancelled = true;
    };
  }, [showError]);

  useEffect(() => {
    if (activeView !== "audit" && activeView !== "security") return;
    let cancelled = false;
    setAuditLoading(true);
    getAuditLogs()
      .then((data) => {
        if (!cancelled) setAuditEntries(data.entries);
      })
      .finally(() => {
        if (!cancelled) setAuditLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeView]);

  useEffect(() => {
    if (activeView !== "watchlist") return;
    let cancelled = false;
    getWatchlist().then((data) => {
      if (!cancelled) setWatchlist(data.entries);
    });
    return () => {
      cancelled = true;
    };
  }, [activeView]);

  useEffect(() => {
    if (!canSimulate) return;
    const timer = setInterval(() => {
      if (!liveOnRef.current) return;
      void simulateTransaction().then(({ transaction, case: newCase }) => {
        setTransactions((prev) => [transaction, ...prev].slice(0, 60));
        if (newCase) {
          setCases((prev) => [newCase, ...prev].slice(0, 20));
        }
      });
    }, 3200);
    return () => clearInterval(timer);
  }, [canSimulate]);

  const handleAdvanceCase = useCallback((txId: string, resolution?: CaseResolution) => {
    void advanceCase(txId, resolution).then(({ status, resolution: appliedResolution }) => {
      setCases((prev) =>
        prev.map((c) => (c.txId === txId ? { ...c, status, resolution: appliedResolution } : c))
      );
    }).catch(() => showError("update the case"));
  }, [showError]);

  const handleToggleRule = useCallback((id: string, enabled: boolean) => {
    const apply = (value: boolean) => setRules((prev) => prev.map((r) => (r.id === id ? { ...r, enabled: value } : r)));
    apply(enabled);
    void toggleRule(id, enabled).catch(() => {
      apply(!enabled);
      showError("change the rule");
    });
  }, [showError]);

  const handleUpdateRule = useCallback(
    (id: string, fields: { name: string; description: string; ruleType: RuleType; config: Record<string, unknown> }) => {
      void updateRule(id, fields).then(({ rule }) => {
        setRules((prev) => prev.map((r) => (r.id === id ? rule : r)));
      }).catch(() => showError("save the rule"));
    },
    [showError]
  );

  const handleCreateRule = useCallback(
    (fields: { name: string; description: string; ruleType: RuleType; config: Record<string, unknown> }) => {
      void createRule(fields).then(({ rule }) => {
        setRules((prev) => [...prev, rule]);
      }).catch(() => showError("create the rule"));
    },
    [showError]
  );

  const handleAddWatchlistEntry = useCallback(
    (fields: { listType: WatchlistType; entryType: WatchlistEntryType; value: string; reason?: string }) => {
      void addWatchlistEntry(fields).then(({ entry }) => {
        setWatchlist((prev) => [entry, ...prev]);
      }).catch(() => showError("add the entry"));
    },
    [showError]
  );

  const handleRemoveWatchlistEntry = useCallback((id: number) => {
    void removeWatchlistEntry(id).then(() => {
      setWatchlist((prev) => prev.filter((e) => e.id !== id));
    }).catch(() => showError("remove the entry"));
  }, [showError]);

  const handleExportReport = useCallback(
    (report: Report) => {
      void exportReport(report.id)
        .then(({ filename, csv }) => {
          // The leading BOM makes Excel read symbols such as the naira sign correctly.
          const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
          const link = document.createElement("a");
          link.href = url;
          link.download = filename;
          link.click();
          URL.revokeObjectURL(url);
          showToast(`${report.name} downloaded`);
        })
        .catch(() => showError(`export the ${report.name}`));
    },
    [showToast, showError]
  );

  const txCount = transactions.length;
  const safeCount = transactions.filter((t) => t.riskScore <= 30).length;
  const blockedCount = transactions.filter((t) => t.riskScore > 80).length;
  const fraudPrevented = transactions
    .filter((t) => t.riskScore > 80)
    .reduce((sum, t) => sum + (t.currencySymbol === "₦" ? t.amount / 1600 : t.amount), 0);

  const kpis = useMemo(
    () => [
      { label: "Transactions", value: txCount.toLocaleString(), sub: "Most recent activity" },
      {
        label: "Safe",
        value: safeCount.toLocaleString(),
        sub: ((safeCount / Math.max(txCount, 1)) * 100).toFixed(0) + "% of total",
      },
      { label: "Blocked", value: blockedCount.toLocaleString(), sub: "Blocked automatically" },
      { label: "Fraud prevented", value: "$" + Math.round(fraudPrevented).toLocaleString(), sub: "Estimated savings" },
    ],
    [txCount, safeCount, blockedCount, fraudPrevented]
  );

  const feedTransactions = useMemo(() => transactions.slice(0, 10), [transactions]);

  const riskRegions = useMemo(() => {
    const regionCounts: Record<string, number> = {};
    transactions.forEach((t) => {
      regionCounts[t.country] = (regionCounts[t.country] || 0) + (t.riskScore > 60 ? 1 : 0);
    });
    const regions = Object.entries(regionCounts)
      .filter(([, c]) => c > 0)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, count]) => ({ name, count, pct: Math.min(100, count * 22) + "%", color: "#FF9300" }));
    return regions.length ? regions : [{ name: "No flagged regions yet", count: 0, pct: "4%", color: "#E5E7EB" }];
  }, [transactions]);

  const riskBuckets = useMemo(() => {
    const counts = { Low: 0, Medium: 0, High: 0, Critical: 0 };
    transactions.forEach((t) => {
      counts[riskBucket(t.riskScore).label]++;
    });
    return [
      { label: "Low", color: "#22C55E", count: counts.Low },
      { label: "Medium", color: "#EAB308", count: counts.Medium },
      { label: "High", color: "#FF9300", count: counts.High },
      { label: "Critical", color: "#EF4444", count: counts.Critical },
    ].map((b) => ({ ...b, pct: Math.round((b.count / Math.max(txCount, 1)) * 100) + "%" }));
  }, [transactions, txCount]);

  const filteredTransactions = useMemo(() => {
    const search = txSearch.toLowerCase();
    return transactions.filter((t) => {
      const matchesSearch = !search || t.customer.toLowerCase().includes(search) || t.ip.includes(search);
      const bucket = riskBucket(t.riskScore).label.toLowerCase();
      const matchesFilter = txRiskFilter === "all" || bucket === txRiskFilter;
      return matchesSearch && matchesFilter;
    });
  }, [transactions, txSearch, txRiskFilter]);

  const activeAlertsCount = cases.filter((c) => c.status !== "resolved").length;

  return (
    <div className="flex h-screen w-full overflow-hidden bg-ink-100 text-ink-800 dark:bg-night dark:text-white">
      <Sidebar
        navItems={visibleNav}
        activeView={activeView}
        onNavigate={setActiveView}
        liveOn={liveOn}
        onToggleLive={canSimulate ? () => setLiveOn((v) => !v) : undefined}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex h-screen min-w-0 flex-1 flex-col">
        <Topbar
          title={VIEW_TITLES[activeView]}
          activeAlertsCount={activeAlertsCount}
          userName={userName}
          userInitials={userInitials}
          isPlatformAdmin={isPlatformAdmin}
          onOpenSidebar={() => setSidebarOpen(true)}
          onOpenCases={visibleNav.some((item) => item.id === "cases") ? () => setActiveView("cases") : undefined}
        />

        <div className="flex-1 overflow-y-auto p-4 md:p-7">
          {activeView === "overview" && (
            <OverviewView
              kpis={kpis}
              feedTransactions={feedTransactions}
              liveOn={liveOn}
              riskRegions={riskRegions}
              riskBuckets={riskBuckets}
              txCount={txCount}
            />
          )}
          {activeView === "transactions" && (
            <TransactionsView
              transactions={filteredTransactions}
              txCount={txCount}
              search={txSearch}
              onSearchChange={setTxSearch}
              riskFilter={txRiskFilter}
              onRiskFilterChange={setTxRiskFilter}
              onSelectIdentity={canViewIdentities ? setOpenIdentity : undefined}
            />
          )}
          {activeView === "cases" && (
            <CasesView
              cases={cases}
              onAdvance={handleAdvanceCase}
              onSelectIdentity={canViewIdentities ? setOpenIdentity : undefined}
            />
          )}
          {activeView === "rules" && (
            <RulesView rules={rules} onToggle={handleToggleRule} onUpdate={handleUpdateRule} onCreate={handleCreateRule} />
          )}
          {activeView === "watchlist" && (
            <WatchlistView
              entries={watchlist}
              canManage={canManageWatchlist}
              onAdd={handleAddWatchlistEntry}
              onRemove={handleRemoveWatchlistEntry}
            />
          )}
          {activeView === "reports" && (
            <ReportsView reports={REPORT_DEFS as Report[]} onExport={handleExportReport} />
          )}
          {activeView === "audit" && <AuditLogView entries={auditEntries} loading={auditLoading} />}
          {activeView === "security" && <SecurityCenterView entries={auditEntries} loading={auditLoading} />}
          {activeView === "identities" && <IdentitySearchView onSelectIdentity={setOpenIdentity} />}
          {activeView === "scam_scanner" && <ScamMessageAnalyzerView />}
          {activeView === "trust_network" && (
            <TrustNetworkView canClaimBusiness={canClaimBusinessPassport} canVerifyIdentity={canVerifyIdentity} />
          )}
        </div>
      </div>

      {openIdentity && (
        <IdentityProfilePanel
          customer={openIdentity}
          onClose={() => setOpenIdentity(null)}
          onSelectIdentity={setOpenIdentity}
          canVerifyIdentity={canVerifyIdentity}
        />
      )}

      <Toast message={toast.message} error={toast.error} />
    </div>
  );
}
