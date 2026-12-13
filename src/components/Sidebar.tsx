"use client";

import type { View } from "@/lib/types";

interface NavItem {
  id: string;
  label: string;
  icon: string;
}

interface SidebarProps {
  navItems: NavItem[];
  activeView: View;
  onNavigate: (view: View) => void;
  liveOn: boolean;
  onToggleLive?: () => void;
  open: boolean;
  onClose: () => void;
}

const GROUPS: { title: string; ids: string[] }[] = [
  { title: "Monitor", ids: ["overview", "transactions", "security"] },
  { title: "Investigate", ids: ["cases", "identities", "watchlist", "scam_scanner", "trust_network"] },
  { title: "Manage", ids: ["rules", "reports", "audit"] },
];

export default function Sidebar({ navItems, activeView, onNavigate, liveOn, onToggleLive, open, onClose }: SidebarProps) {
  const grouped = GROUPS.map((group) => ({
    title: group.title,
    items: navItems.filter((item) => group.ids.includes(item.id)),
  })).filter((group) => group.items.length > 0);
  const ungrouped = navItems.filter((item) => !GROUPS.some((group) => group.ids.includes(item.id)));
  if (ungrouped.length > 0) grouped.push({ title: "More", items: ungrouped });

  return (
    <>
      {open && <div onClick={onClose} className="fixed inset-0 z-30 bg-black/50 md:hidden" aria-hidden />}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[240px] flex-none flex-col gap-6 bg-night-deep p-4 py-5 transition-[transform,visibility] duration-200 md:visible md:static md:z-auto md:translate-x-0 ${
          open ? "visible translate-x-0" : "invisible -translate-x-full"
        }`}
      >
        <div className="flex items-center gap-2.5 px-2">
          {/* eslint-disable-next-line @next/next/no-img-element -- small static brand mark, not worth next/image's pipeline */}
          <img src="/logo.png" alt="" className="h-[34px] w-[34px] flex-none rounded-lg" />
          <div className="text-[16px] font-extrabold leading-tight text-white">
            FraudShield <span className="text-brand">AI</span>
          </div>
        </div>

        <nav className="-mx-1 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-1">
          {grouped.map((group) => (
            <div key={group.title} className="flex flex-col gap-0.5">
              <div className="px-3 pb-1 text-[12px] font-medium text-white/40">{group.title}</div>
              {group.items.map((item) => {
                const active = item.id === activeView;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-current={active ? "page" : undefined}
                    onClick={() => {
                      onNavigate(item.id as View);
                      onClose();
                    }}
                    className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-left text-[13.5px] transition-colors focus-visible:outline-2 focus-visible:outline-brand ${
                      active ? "bg-white/10 font-semibold text-white" : "font-medium text-white/65 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <i className={`${item.icon} w-4 text-center ${active ? "text-brand" : ""}`} aria-hidden />
                    {item.label}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {onToggleLive && (
          <div className="flex items-center justify-between gap-2 border-t border-white/10 px-2 pt-4 text-[12px] font-semibold">
            <div className="flex items-center gap-2 text-white/70">
              <span className={`h-2 w-2 rounded-full ${liveOn ? "animate-rm-pulse bg-success" : "bg-ink-400"}`} />
              {liveOn ? "Live feed" : "Feed paused"}
            </div>
            <button type="button" onClick={onToggleLive} className="cursor-pointer text-brand hover:underline">
              {liveOn ? "Pause" : "Resume"}
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
