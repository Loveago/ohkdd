"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutGrid,
  Zap,
  Send,
  ListOrdered,
  AlertOctagon,
  Users2,
  Package2,
  Wallet2,
  ArrowLeftRight,
  BadgeCheck,
  ShieldCheck,
  Terminal,
  Store,
  BarChart2,
  ShieldAlert,
  Search,
  Headphones,
  Menu,
  X,
  LogOut,
  GitBranch,
  Plus,
  Clock,
  ArrowUpRight,
} from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/app-nav";
import { InstallAppButton } from "@/components/pwa-install-prompt";
import { NotificationCenter } from "@/components/notifications/notification-center";
import { AnnouncementBar } from "@/components/announcement-bar";
import { PopupAnnouncementModal, type PopupAnnouncementData } from "@/components/popup-announcement-modal";
import { SystemChatWidget } from "@/components/chat/system-chat-widget";
import { cn } from "@/lib/utils";
import { formatGHS } from "@/lib/types";
import type { AuthUser } from "@/lib/types";

interface BundlePortalShellProps {
  user: AuthUser;
  children: React.ReactNode;
  announcement?: string | null;
  offlineNotice?: string | null;
  popupAnnouncement?: PopupAnnouncementData | null;
}

interface PortalNavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  section: "Dispatch" | "Ledger" | "Tools" | "Admin";
  adminOnly?: boolean;
}

const NAV_ITEMS: PortalNavItem[] = [
  { href: "/dashboard", label: "Overview", icon: LayoutGrid, section: "Dispatch" },
  { href: "/dashboard/buy-now", label: "Buy Bundle", icon: Zap, section: "Dispatch" },
  { href: "/dashboard/send", label: "Bulk Order", icon: Send, section: "Dispatch" },
  { href: "/dashboard/orders", label: "Orders", icon: ListOrdered, section: "Dispatch" },
  { href: "/dashboard/not-received", label: "Complaints", icon: AlertOctagon, section: "Dispatch" },
  { href: "/dashboard/customers", label: "Customers", icon: Users2, section: "Dispatch" },

  { href: "/dashboard/billing", label: "Wallet & Billing", icon: Wallet2, section: "Ledger" },
  { href: "/dashboard/transactions", label: "Transactions", icon: ArrowLeftRight, section: "Ledger" },
  { href: "/dashboard/reports", label: "Order Statistics", icon: BarChart2, section: "Ledger" },

  { href: "/dashboard/mtn-verification", label: "MTN Verification", icon: BadgeCheck, section: "Tools" },
  { href: "/dashboard/afa", label: "AFA Registration", icon: ShieldCheck, section: "Tools" },
  { href: "/dashboard/api", label: "Developer API", icon: Terminal, section: "Tools" },
  { href: "/dashboard/storefront", label: "Storefront", icon: Store, section: "Tools" },
  { href: "/dashboard/affiliate", label: "Subagent", icon: GitBranch, section: "Tools" },

  { href: "/admin", label: "Admin Console", icon: ShieldAlert, section: "Admin", adminOnly: true },
];

const SECTIONS: PortalNavItem["section"][] = ["Dispatch", "Ledger", "Tools", "Admin"];

const BOTTOM_NAV_ITEMS = [
  { href: "/dashboard", label: "Home", icon: LayoutGrid },
  { href: "/dashboard/storefront", label: "Shop", icon: Store },
  { href: "/dashboard/buy-now", label: "Buy", icon: Zap },
  { href: "/dashboard/orders", label: "Orders", icon: ListOrdered },
  { href: "/dashboard/billing", label: "Ledger", icon: Wallet2 },
];

function formatRouteTag(pathname: string): string {
  const parts = pathname.replace(/^\//, "").split("/").filter(Boolean);
  if (parts.length === 0) return "dashboard";
  return parts.slice(0, 3).join(" / ");
}

export function BundlePortalShell({
  user,
  announcement,
  offlineNotice,
  popupAnnouncement,
  children,
}: BundlePortalShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");

  const isAdmin = user.role === "ADMIN" || user.role === "MANAGER";
  const isSubAgent = Boolean(user.referredById);

  const visibleNavItems = NAV_ITEMS.filter((item) => {
    if (item.adminOnly && !isAdmin) return false;
    if (isSubAgent && (item.href === "/dashboard/affiliate" || item.href === "/dashboard/api")) {
      return false;
    }
    return true;
  });

  const handleSignOut = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } catch {
      router.push("/login");
    }
  };

  const getUserInitials = (name?: string, email?: string) => {
    if (name) {
      const parts = name.trim().split(" ");
      if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
      return name.slice(0, 2).toUpperCase();
    }
    if (email) return email.slice(0, 2).toUpperCase();
    return "OK";
  };

  const routeTag = formatRouteTag(pathname);

  return (
    <div className="min-h-screen bg-[#F6F4EF] dark:bg-[#10100E] text-[#141413] dark:text-[#F2EFE9] flex flex-col font-sans antialiased selection:bg-[#C84B2A] selection:text-white">
      {/* ── GLOBAL ANNOUNCEMENT BAR ───────────────────────────────────────── */}
      {announcement && <AnnouncementBar text={announcement} />}
      <PopupAnnouncementModal announcement={popupAnnouncement} />

      {/* ── 56px ARCHITECTURAL UTILITY BAR ────────────────────────────────── */}
      <header className="h-14 border-b border-[#DFDBD2] dark:border-[#2E2D28] bg-white dark:bg-[#181815] sticky top-0 z-30 flex items-center justify-between gap-2 px-3 sm:px-5 w-full max-w-full">
        {/* Left: Mobile trigger, Brand & Route Tag */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 overflow-hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#DFDBD2] bg-[#F6F4EF] text-[#141413] hover:bg-[#EDEAE2] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#F2EFE9] transition-colors cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            <Menu className="h-4 w-4" strokeWidth={1.75} />
          </button>

          <BrandLogo
            size="sm"
            showTagline={true}
            taglineClassName="hidden sm:block"
            className="shrink min-w-0"
            href="/dashboard"
          />

          <div className="hidden 2xl:flex items-center pl-3 border-l border-[#DFDBD2] dark:border-[#2E2D28] min-w-0">
            <span className="truncate font-mono text-[11px] font-medium text-[#5C5A54] dark:text-[#9A968C]">
              /{routeTag}
            </span>
          </div>
        </div>

        {/* Center: Search Input with mono ⌘K */}
        <div className="hidden md:flex items-center max-w-sm w-full mx-4">
          <div className="relative w-full">
            <Search
              className="h-3.5 w-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#5C5A54] dark:text-[#9A968C] pointer-events-none"
              strokeWidth={1.75}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search orders, bundles..."
              className="w-full h-8 bg-[#F6F4EF] dark:bg-[#22221E] border border-[#DFDBD2] dark:border-[#2E2D28] rounded-md pl-8 pr-11 text-xs text-[#141413] dark:text-[#F2EFE9] placeholder:text-[#5C5A54] dark:placeholder:text-[#9A968C] outline-none focus:border-[#C84B2A] dark:focus:border-[#E2603C] transition-colors"
            />
            <kbd className="absolute right-2 top-1/2 -translate-y-1/2 rounded-sm bg-white dark:bg-[#181815] border border-[#DFDBD2] dark:border-[#2E2D28] text-[#5C5A54] dark:text-[#9A968C] px-1.5 py-0.5 font-mono text-[9px] leading-none pointer-events-none">
              ⌘K
            </kbd>
          </div>
        </div>

        {/* Right: Wallet Strip, Notifications, Segmented Theme Toggle, User */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Flat Hairline-Bordered Wallet Strip */}
          <div className="flex h-8 items-center overflow-hidden rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#22221E] shrink-0">
            <Link
              href="/dashboard/billing"
              className="flex h-full items-center gap-1.5 px-2 sm:px-2.5 font-mono text-[11px] sm:text-xs font-semibold tabular-nums text-[#141413] dark:text-[#F2EFE9] hover:bg-[#EDEAE2] dark:hover:bg-[#2E2D28]/60 transition-colors whitespace-nowrap"
              title="Wallet Balance"
            >
              <Wallet2 className="h-3.5 w-3.5 text-[#C84B2A] dark:text-[#E2603C] shrink-0 hidden sm:inline-block" strokeWidth={1.75} />
              <span>{formatGHS(user.balance || 0)}</span>
            </Link>
            <Link
              href="/dashboard/billing"
              className="flex h-full items-center gap-1 border-l border-[#DFDBD2] dark:border-[#2E2D28] px-2 sm:px-2.5 bg-[#C84B2A] hover:bg-[#A93A1E] dark:bg-[#E2603C] dark:text-[#10100E] dark:hover:bg-[#C84B2A] dark:hover:text-white text-white font-mono text-[10px] font-semibold uppercase tracking-wider transition-colors whitespace-nowrap"
              title="Top Up Wallet"
            >
              <Plus className="h-3 w-3 shrink-0" strokeWidth={2.25} />
              <span className="hidden sm:inline">Top up</span>
            </Link>
          </div>

          {/* Notification Center */}
          <NotificationCenter user={user} admin={isAdmin} announcement={announcement} />

          {/* Crisp Segmented Theme Toggle */}
          <div className="hidden sm:block">
            <ThemeToggle />
          </div>

          {/* User Strip */}
          <div className="flex items-center gap-2 pl-2 border-l border-[#DFDBD2] dark:border-[#2E2D28]">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:pointer-events-none shrink-0"
              title="View account"
            >
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-sm bg-[#141413] dark:bg-[#F2EFE9] text-[#F6F4EF] dark:text-[#10100E] font-mono font-semibold text-[11px]">
                {getUserInitials(user.name, user.email)}
              </div>
            </button>

            <div className="hidden sm:flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold text-[#141413] dark:text-[#F2EFE9] leading-tight max-w-[100px] truncate">
                  {user.name || "Account"}
                </span>
                <span className="rounded-sm bg-[#EDEAE2] dark:bg-[#22221E] text-[#5C5A54] dark:text-[#9A968C] border border-[#DFDBD2] dark:border-[#2E2D28] px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider">
                  {user.role}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSignOut}
              className="hidden sm:flex h-7 w-7 items-center justify-center rounded-sm text-[#5C5A54] dark:text-[#9A968C] hover:text-[#C84B2A] dark:hover:text-[#E2603C] hover:bg-[#C84B2A]/10 dark:hover:bg-[#E2603C]/15 transition-colors cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </header>

      {/* ── BODY: w-60 RULED SIDEBAR + CONTENT ───────────────────────────── */}
      <div className="flex flex-1 overflow-hidden">
        {/* DESKTOP SIDEBAR (w-60) */}
        <aside className="hidden lg:flex flex-col w-60 border-r border-[#DFDBD2] dark:border-[#2E2D28] bg-white dark:bg-[#181815] shrink-0 overflow-y-auto px-3 py-4 justify-between">
          <nav className="space-y-4" aria-label="Portal Navigation">
            {SECTIONS.map((section, idx) => {
              const sectionItems = visibleNavItems.filter((i) => i.section === section);
              if (sectionItems.length === 0) return null;

              return (
                <div
                  key={section}
                  className={cn(
                    "space-y-0.5",
                    idx > 0 && "pt-4 border-t border-[#DFDBD2] dark:border-[#2E2D28]"
                  )}
                >
                  <div className="px-2.5 pb-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#5C5A54] dark:text-[#9A968C]">
                    {section}
                  </div>
                  {sectionItems.map((item) => {
                    const active =
                      item.href === "/dashboard"
                        ? pathname === "/dashboard"
                        : pathname.startsWith(item.href);
                    const Icon = item.icon;

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "group flex items-center gap-2.5 border-l-2 px-2.5 py-2 rounded-r-md text-xs font-medium transition-colors",
                          active
                            ? "border-[#C84B2A] bg-[#EDEAE2]/80 text-[#141413] font-semibold dark:border-[#E2603C] dark:bg-[#22221E] dark:text-[#F2EFE9]"
                            : "border-transparent text-[#5C5A54] hover:bg-[#EDEAE2]/50 hover:text-[#141413] dark:text-[#9A968C] dark:hover:bg-[#22221E]/60 dark:hover:text-[#F2EFE9]"
                        )}
                      >
                        <Icon
                          strokeWidth={1.75}
                          className={cn(
                            "h-4 w-4 shrink-0 transition-colors",
                            active
                              ? "text-[#C84B2A] dark:text-[#E2603C]"
                              : "text-[#5C5A54] group-hover:text-[#141413] dark:text-[#9A968C] dark:group-hover:text-[#F2EFE9]"
                          )}
                        />
                        <span className="truncate flex-1">{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              );
            })}
          </nav>

          {/* okdata Support & Status Footer */}
          <div className="mt-6 pt-3.5 space-y-2.5 border-t border-[#DFDBD2] dark:border-[#2E2D28]">
            <InstallAppButton />
            <Link
              href={isAdmin ? "/admin/chat" : "/dashboard/not-received"}
              className="group flex items-center justify-between p-2.5 rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#22221E] hover:border-[#C84B2A] dark:hover:border-[#E2603C] transition-colors"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-sm bg-white dark:bg-[#181815] border border-[#DFDBD2] dark:border-[#2E2D28] text-[#C84B2A] dark:text-[#E2603C]">
                  <Headphones className="h-3.5 w-3.5" strokeWidth={1.75} />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#141413] dark:text-[#F2EFE9] truncate">
                    okdata<span className="text-[#C84B2A] dark:text-[#E2603C]">.</span> Desk
                  </div>
                  <div className="font-mono text-[9px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                    24/7 Dispatch
                  </div>
                </div>
              </div>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#5C5A54] group-hover:text-[#C84B2A] dark:text-[#9A968C] dark:group-hover:text-[#E2603C] shrink-0" strokeWidth={1.75} />
            </Link>

            <div className="flex items-center justify-between px-1 font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#1F5C45] dark:bg-[#4A9E7D]" />
                <span>Networks Live</span>
              </span>
              <span>GMT</span>
            </div>
          </div>
        </aside>

        {/* MOBILE DRAWER */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-[#10100E]/60"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="relative flex flex-col w-[85%] max-w-xs bg-white dark:bg-[#181815] border-r border-[#DFDBD2] dark:border-[#2E2D28] p-4 space-y-4 z-10 overflow-y-auto">
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b border-[#DFDBD2] dark:border-[#2E2D28]">
                <BrandLogo size="sm" />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] text-[#5C5A54] dark:text-[#9A968C] hover:text-[#141413] dark:hover:text-[#F2EFE9] p-1"
                  aria-label="Close menu"
                >
                  <X className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>

              {/* User Account Brief */}
              <div className="rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#22221E] p-3 flex items-center gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-[#141413] dark:bg-[#F2EFE9] text-[#F6F4EF] dark:text-[#10100E] font-mono font-semibold text-xs">
                  {getUserInitials(user.name, user.email)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="text-xs font-semibold text-[#141413] dark:text-[#F2EFE9] truncate">
                      {user.name || "Account"}
                    </p>
                    <span className="rounded-sm border border-[#DFDBD2] dark:border-[#2E2D28] bg-white dark:bg-[#181815] text-[#5C5A54] dark:text-[#9A968C] px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider shrink-0">
                      {user.role}
                    </span>
                  </div>
                  <p className="text-[11px] font-mono tabular-nums text-[#C84B2A] dark:text-[#E2603C] font-semibold mt-0.5">
                    {formatGHS(user.balance || 0)}
                  </p>
                </div>
              </div>

              <nav className="space-y-4">
                {SECTIONS.map((section, idx) => {
                  const sectionItems = visibleNavItems.filter((i) => i.section === section);
                  if (sectionItems.length === 0) return null;
                  return (
                    <div
                      key={section}
                      className={cn(
                        "space-y-0.5",
                        idx > 0 && "pt-3 border-t border-[#DFDBD2] dark:border-[#2E2D28]"
                      )}
                    >
                      <div className="px-2.5 pb-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#5C5A54] dark:text-[#9A968C]">
                        {section}
                      </div>
                      {sectionItems.map((item) => {
                        const active =
                          item.href === "/dashboard"
                            ? pathname === "/dashboard"
                            : pathname.startsWith(item.href);
                        const Icon = item.icon;
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setMobileMenuOpen(false)}
                            className={cn(
                              "flex items-center gap-2.5 border-l-2 px-2.5 py-2 rounded-r-md text-xs font-medium min-h-[40px]",
                              active
                                ? "border-[#C84B2A] bg-[#EDEAE2]/80 text-[#141413] font-semibold dark:border-[#E2603C] dark:bg-[#22221E] dark:text-[#F2EFE9]"
                                : "border-transparent text-[#5C5A54] dark:text-[#9A968C] hover:text-[#141413] dark:hover:text-[#F2EFE9] hover:bg-[#EDEAE2]/50 dark:hover:bg-[#22221E]/60"
                            )}
                          >
                            <Icon
                              strokeWidth={1.75}
                              className={cn(
                                "h-4 w-4 shrink-0",
                                active && "text-[#C84B2A] dark:text-[#E2603C]"
                              )}
                            />
                            <span>{item.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  );
                })}
              </nav>

              <div className="pt-3 border-t border-[#DFDBD2] dark:border-[#2E2D28] mt-auto space-y-2.5">
                <InstallAppButton />
                <div className="flex items-center justify-between px-1">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                    Theme
                  </span>
                  <ThemeToggle />
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="w-full flex items-center justify-center gap-2 rounded-md border border-[#C84B2A]/40 bg-[#C84B2A]/10 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#C84B2A] dark:border-[#E2603C]/40 dark:bg-[#E2603C]/10 dark:text-[#E2603C] transition-colors"
                >
                  <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Sign Out</span>
                </button>
                <p className="text-center font-mono text-[10px] text-[#5C5A54] dark:text-[#9A968C]">
                  okdata<span className="text-[#C84B2A] dark:text-[#E2603C]">.</span> Ghana Data Dispatch
                </p>
              </div>
            </div>
          </div>
        )}

        {/* MAIN PAGE VIEWPORT */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-3.5 sm:p-5 lg:p-6 pb-28 lg:pb-8 flex flex-col justify-between w-full max-w-full">
          <div className="max-w-7xl mx-auto space-y-5 w-full">
            {offlineNotice && (
              <div className="flex items-start gap-3 rounded-md border border-[#B8860B]/40 border-l-2 border-l-[#B8860B] bg-white dark:bg-[#181815] px-4 py-3 text-xs text-[#141413] dark:text-[#F2EFE9]">
                <Clock className="h-4 w-4 shrink-0 mt-0.5 text-[#B8860B] dark:text-[#D4A017]" strokeWidth={1.75} />
                <div>
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#8A6508] dark:text-[#E6B84C]">
                    Dispatch Paused
                  </p>
                  <p className="mt-0.5 text-[#5C5A54] dark:text-[#9A968C]">{offlineNotice}</p>
                </div>
              </div>
            )}
            {children}
          </div>

          {/* Global Bottom Footer */}
          <footer className="mt-10 border-t border-[#DFDBD2] dark:border-[#2E2D28] pt-4 text-xs text-[#5C5A54] dark:text-[#9A968C] w-full max-w-7xl mx-auto">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 font-mono text-[11px]">
                <span>
                  okdata<span className="text-[#C84B2A] dark:text-[#E2603C]">.</span> © {new Date().getFullYear()}
                </span>
                <span>/</span>
                <Link href="/about" target="_blank" className="hover:text-[#C84B2A] dark:hover:text-[#E2603C] transition-colors">
                  About
                </Link>
                <span className="text-[#DFDBD2] dark:text-[#2E2D28]">·</span>
                <Link href="/faq" target="_blank" className="hover:text-[#C84B2A] dark:hover:text-[#E2603C] transition-colors">
                  FAQ
                </Link>
                <span className="text-[#DFDBD2] dark:text-[#2E2D28]">·</span>
                <Link href="/reviews" target="_blank" className="hover:text-[#C84B2A] dark:hover:text-[#E2603C] transition-colors">
                  Reviews
                </Link>
                <span className="text-[#DFDBD2] dark:text-[#2E2D28]">·</span>
                <Link href="/terms" target="_blank" className="hover:text-[#C84B2A] dark:hover:text-[#E2603C] transition-colors">
                  Terms
                </Link>
                <span>/</span>
                <Link href="/refund-policy" target="_blank" className="hover:text-[#C84B2A] dark:hover:text-[#E2603C] transition-colors">
                  Refunds
                </Link>
                <span>/</span>
                <Link href="/privacy" target="_blank" className="hover:text-[#C84B2A] dark:hover:text-[#E2603C] transition-colors">
                  Privacy
                </Link>
              </div>
              <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] uppercase tracking-wider">
                <span>Ghana Data Dispatch</span>
                <span>/</span>
                <div className="flex items-center gap-1.5 text-[#1F5C45] dark:text-[#4A9E7D]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#1F5C45] dark:bg-[#4A9E7D]" />
                  <span>Operational</span>
                </div>
              </div>
            </div>
          </footer>
        </main>
      </div>

      {/* ── MOBILE BOTTOM NAVIGATION BAR ──────────────────────────────────── */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-[#181815] border-t border-[#DFDBD2] dark:border-[#2E2D28] px-1 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] flex items-center justify-around">
        {BOTTOM_NAV_ITEMS.map((item) => {
          const active =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center py-0.5 px-2 transition-colors min-w-[54px] text-center border-t-2 -mt-[7px] pt-2",
                active
                  ? "border-[#C84B2A] text-[#C84B2A] dark:border-[#E2603C] dark:text-[#E2603C]"
                  : "border-transparent text-[#5C5A54] dark:text-[#9A968C] hover:text-[#141413] dark:hover:text-[#F2EFE9]"
              )}
            >
              <Icon className="h-4.5 w-4.5" strokeWidth={1.75} />
              <span className="font-mono text-[9px] uppercase tracking-wide mt-1 leading-none">
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>

      {/* Floating System Support Chat Bubble */}
      <SystemChatWidget user={user} />
    </div>
  );
}

export { BundlePortalShell as CommonTechShell };
export type { BundlePortalShellProps as CommonTechShellProps };
