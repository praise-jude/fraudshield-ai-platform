"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface TopbarProps {
  title: string;
  activeAlertsCount: number;
  userName: string;
  userInitials: string;
  onOpenSidebar: () => void;
  onOpenCases?: () => void;
  isPlatformAdmin?: boolean;
}

export default function Topbar({ title, activeAlertsCount, userName, userInitials, onOpenSidebar, onOpenCases, isPlatformAdmin }: TopbarProps) {
  const router = useRouter();
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  async function handleSignOut() {
    await fetch("/api/auth/sign-out", { method: "POST" });
    router.push("/auth/sign-in");
    router.refresh();
  }

  return (
    <div className="flex h-16 flex-none items-center justify-between border-b border-ink-200 bg-white px-4 md:px-7 dark:border-white/10 dark:bg-ink-900">
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenSidebar}
          aria-label="Open menu"
          className="text-[18px] text-ink-600 md:hidden dark:text-white/60"
        >
          <i className="fa-solid fa-bars" />
        </button>
        <div className="text-[18px] font-bold text-ink-800 dark:text-white">{title}</div>
      </div>
      <div className="flex items-center gap-4.5">
        {mounted && (
          <button
            onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
            aria-label="Toggle theme"
            className="text-[16px] text-ink-600 dark:text-white/60"
          >
            <i className={`fa-solid ${theme === "dark" || resolvedTheme === "dark" ? "fa-sun" : "fa-moon"}`} />
          </button>
        )}
        <button
          type="button"
          onClick={onOpenCases}
          disabled={!onOpenCases}
          aria-label={`Open cases, ${activeAlertsCount} unresolved`}
          className="relative cursor-pointer disabled:cursor-default"
        >
          <i className="fa-solid fa-bell text-[16px] text-ink-600 dark:text-white/60" />
          {activeAlertsCount > 0 && (
            <span className="absolute -right-[5px] -top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-danger text-[9px] font-bold text-white">
              {activeAlertsCount}
            </span>
          )}
        </button>
        <DropdownMenu>
          <DropdownMenuTrigger className="flex cursor-pointer items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-deep text-[13px] font-bold text-white">
              {userInitials}
            </div>
            <div className="hidden text-[13px] font-semibold text-ink-800 sm:block dark:text-white">{userName}</div>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {isPlatformAdmin && (
              <DropdownMenuItem onClick={() => router.push("/admin")}>
                <i className="fa-solid fa-user-shield mr-2" />
                Admin control center
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onClick={handleSignOut}>
              <i className="fa-solid fa-right-from-bracket mr-2" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
