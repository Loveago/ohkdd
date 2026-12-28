"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  Lock,
  LogOut,
  Radio,
  Wallet2,
  Plus,
  Menu,
  X,
  Send,
  ListOrdered,
  LayoutGrid,
  ArrowUpRight,
  Zap,
  Store,
} from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { useToast } from "@/components/toast";
import {
  ThemeToggle,
  AppSidebarNav,
  adminNav,
  userNav,
  resolveNavIcon,
  useNavBadges,
  isActive,
  type NavItem,
  type ExtraNavItem,
} from "@/components/app-nav";
import { formatGHS, canAccessDeveloperApi, type AuthUser } from "@/lib/types";
import { cn } from "@/lib/utils";
import { SystemChatWidget } from "@/components/chat/system-chat-widget";
import { UserWalkthrough, TourLauncherButton } from "@/components/onboarding/user-walkthrough";
import { NotificationCenter } from "@/components/notifications/notification-center";

/** Derive a clean mono route breadcrumb from the current pathname. */
function formatRouteTag(pathname: string, admin?: boolean): string {
  const clean = pathname.replace(/^\//, "").split("/").filter(Boolean);
  if (clean.length === 0) return admin ? "admin" : "dashboard";
  return clean.slice(0, 3).join(" / ");
}

/** Seconds elapsed since the last user interaction (mouse, key, scroll, touch). */
function useIdleSeconds() {
  const [idle, setIdle] = React.useState(0);
  React.useEffect(() => {
    let last = Date.now();
    const bump = () => {
      last = Date.now();
    };
    const events = ["mousemove", "keydown", "click", "scroll", "touchstart"] as const;
    events.forEach((e) => window.addEventListener(e, bump, { passive: true }));
    const timer = window.setInterval(
      () => setIdle(Math.floor((Date.now() - last) / 1000)),
      1000
    );
    return () => {
      events.forEach((e) => window.removeEventListener(e, bump));
      window.clearInterval(timer);
    };
  }, []);
  return idle;
}

function IdleIndicator({ idle }: { idle: number }) {
  const active = idle < 5;
  return (
    <div
      className="hidden h-7 shrink-0 items-center gap-1.5 rounded-sm border border-[#DFDBD2] bg-[#EDEAE2]/70 px-2 font-mono text-[10px] font-medium uppercase tracking-wider text-[#5C5A54] xl:flex dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#9A968C]"
      title={active ? "Session active" : `Idle for ~${idle}s`}
    >
      <Radio
        strokeWidth={1.75}
        className={cn(
          "h-3 w-3",
          active
            ? "text-[#1F5C45] dark:text-[#4A9E7D]"
            : "text-[#5C5A54] dark:text-[#9A968C]"
        )}
      />
      <span className="tabular-nums">{active ? "LIVE" : `IDLE ${idle}S`}</span>
    </div>
  );
}

/** Global announcement banner — flat architectural notice strip */
function AnnouncementBar({ text }: { text: string }) {
  return (
    <div
      className="banner-container relative z-30 overflow-hidden border-b border-[#2E2D28] bg-[#141413] py-1.5 text-[#F2EFE9] dark:bg-[#181815]"
      role="region"
      aria-label="Platform Announcement"
    >
      <div className="relative flex w-full overflow-hidden">
        <div className="animate-banner-slide py-0.5 text-xs font-medium tracking-wide text-[#F2EFE9]">
          <span className="inline-flex items-center gap-2.5 px-6">
            <span className="rounded-sm bg-[#C84B2A] px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-widest text-white">
              Notice
            </span>
            <span>{text}</span>
          </span>
        </div>
      </div>
    </div>
  );
}

function Avatar({ user, className }: { user: AuthUser; className?: string }) {
  const initials = user.name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-sm bg-[#141413] font-mono text-[10px] font-semibold text-[#F6F4EF] dark:bg-[#F2EFE9] dark:text-[#10100E]",
        className
      )}
    >
      {initials}
    </span>
  );
}

function RoleBadge({ role, className }: { role: string; className?: string }) {
  const label = role.toUpperCase();
  return (
    <span
      className={cn(
        "shrink-0 rounded-sm border border-[#DFDBD2] bg-[#EDEAE2] px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-[#5C5A54] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#9A968C]",
        className
      )}
    >
      {label}
    </span>
  );
}

export function AppShell({
  user,
  children,
  admin,
  announcement,
  extraNavItems,
  supportWhatsapp,
  supportPhone,
  supportTelegram,
  supportEmail,
  footerText,
  allowedNavHrefs,
}: {
  user: AuthUser;
  children: React.ReactNode;
  admin?: boolean;
  announcement?: string | null;
  extraNavItems?: ExtraNavItem[];
  supportWhatsapp?: string;
  supportPhone?: string;
  supportTelegram?: string;
  supportEmail?: string;
  footerText?: string;
  allowedNavHrefs?: string[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { toast } = useToast();
  const idle = useIdleSeconds();

  const [mobileDrawerOpen, setMobileDrawerOpen] = React.useState(false);
  const [balance, setBalance] = React.useState<number>(user.balance ?? 0);

  // Close mobile drawer on route change
  React.useEffect(() => {
    setMobileDrawerOpen(false);
  }, [pathname]);

  // Lock body scroll when mobile drawer is open
  React.useEffect(() => {
    if (mobileDrawerOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileDrawerOpen]);

  const resolvedExtras: NavItem[] = (extraNavItems ?? []).map((item) => ({
    ...item,
    icon: resolveNavIcon(item.icon),
  }));

  let userItems: NavItem[] = [];
  if (!admin) {
    const buyNow = userNav.find((i) => i.href === "/dashboard/buy-now");
    const bulkOrder = userNav.find((i) => i.href === "/dashboard/send");
    const sentOrders = userNav.find((i) => i.href === "/dashboard/orders");
    const notReceived = userNav.find((i) => i.href === "/dashboard/not-received");
    const billing = userNav.find((i) => i.href === "/dashboard/billing");
    const mtn = userNav.find((i) => i.href === "/dashboard/mtn-verification");
    const isSubAgent = Boolean(user.referredById);
    const api =
      !isSubAgent && canAccessDeveloperApi(user.role, user.referredById)
        ? userNav.find((i) => i.href === "/dashboard/api")
        : undefined;
    const others = userNav.filter(
      (i) =>
        ![
          "/dashboard/buy-now",
          "/dashboard/send",
          "/dashboard/orders",
          "/dashboard/not-received",
          "/dashboard/billing",
          "/dashboard/mtn-verification",
          "/dashboard/api",
        ].includes(i.href) && !(isSubAgent && i.href === "/dashboard/affiliate")
    );

    userItems = [
      buyNow,
      bulkOrder,
      sentOrders,
      notReceived,
      billing,
      ...resolvedExtras,
      mtn,
      api,
      ...others,
    ].filter(Boolean) as NavItem[];
  }

  React.useEffect(() => {
    setBalance(user.balance ?? 0);
  }, [user.balance]);

  React.useEffect(() => {
    let isMounted = true;
    const refreshBalance = async () => {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const data = await res.json();
          if (isMounted && data.user && typeof data.user.balance === "number") {
            setBalance(data.user.balance);
          }
        }
      } catch {}
    };

    refreshBalance();

    const handleCustomUpdate = (e: Event) => {
      const customEvent = e as CustomEvent<{ balance?: number }>;
      if (customEvent.detail && typeof customEvent.detail.balance === "number") {
        setBalance(customEvent.detail.balance);
      } else {
        refreshBalance();
      }
    };

    window.addEventListener("balance-update", handleCustomUpdate);
    window.addEventListener("focus", refreshBalance);

    return () => {
      isMounted = false;
      window.removeEventListener("balance-update", handleCustomUpdate);
      window.removeEventListener("focus", refreshBalance);
    };
  }, [pathname]);

  let adminItems = adminNav;
  if (admin && user.role === "SECRETARY" && allowedNavHrefs && allowedNavHrefs.length > 0) {
    adminItems = adminNav.filter((i) => allowedNavHrefs.includes(i.href) || i.href === "/admin");
  }
  const isSecretaryRestricted = Boolean(
    admin &&
      user.role === "SECRETARY" &&
      allowedNavHrefs &&
      allowedNavHrefs.length > 0 &&
      pathname !== "/admin" &&
      !allowedNavHrefs.some((h) => pathname === h || pathname.startsWith(`${h}/`))
  );

  const items: NavItem[] = admin ? adminItems : userItems;
  const badges = useNavBadges(admin);

  const onLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    toast("Signed out", "info");
    router.push("/login");
    router.refresh();
  };

  const isStaffRole = user.role === "ADMIN" || user.role === "MANAGER" || user.role === "SECRETARY";
  const routeTag = formatRouteTag(pathname, admin);

  return (
    <div className="min-h-screen bg-[#F6F4EF] dark:bg-[#10100E] text-[#141413] dark:text-[#F2EFE9] flex flex-col font-sans selection:bg-[#C84B2A] selection:text-white">
      {announcement && <AnnouncementBar text={announcement} />}

      {/* Top Architectural Utility Bar (h-14) */}
      <header className="sticky top-0 z-40 h-14 border-b border-[#DFDBD2] bg-white dark:border-[#2E2D28] dark:bg-[#181815]">
        <div className="mx-auto flex h-full w-full max-w-[1600px] items-center justify-between gap-3 px-3 sm:px-5">
          <div className="flex items-center gap-3 min-w-0">
            {/* Mobile Drawer Trigger */}
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open Navigation Menu"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#DFDBD2] bg-[#F6F4EF] text-[#141413] hover:bg-[#EDEAE2] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#F2EFE9] lg:hidden cursor-pointer"
            >
              <Menu className="h-4 w-4" strokeWidth={1.75} />
            </button>

            <BrandLogo href={admin ? "/admin" : "/dashboard/buy-now"} size="sm" />

            {/* Subtle mono route/breadcrumb tag */}
            <div className="hidden md:flex items-center gap-2.5 pl-3 border-l border-[#DFDBD2] dark:border-[#2E2D28] min-w-0">
              <span className="truncate font-mono text-[11px] font-medium text-[#5C5A54] dark:text-[#9A968C]">
                /{routeTag}
              </span>
            </div>

            <IdleIndicator idle={idle} />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Mobile Compact Balance */}
            {!admin && (
              <Link
                href="/dashboard/billing"
                className="flex sm:hidden items-center gap-1.5 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-2 py-1 font-mono text-[11px] font-semibold tabular-nums text-[#141413] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#F2EFE9] shrink-0 whitespace-nowrap"
                title="View wallet & billing"
              >
                <Wallet2 className="h-3.5 w-3.5 text-[#C84B2A] dark:text-[#E2603C]" strokeWidth={1.75} />
                <span>{formatGHS(balance)}</span>
              </Link>
            )}

            {/* Desktop Flat Hairline-Bordered Wallet Strip */}
            {!admin && (
              <div className="hidden sm:flex h-8 items-center overflow-hidden rounded-md border border-[#DFDBD2] bg-[#F6F4EF] dark:border-[#2E2D28] dark:bg-[#22221E]">
                <Link
                  href="/dashboard/billing"
                  className="flex h-full items-center gap-2 whitespace-nowrap px-2.5 font-mono text-xs font-semibold tabular-nums text-[#141413] hover:bg-[#EDEAE2] dark:text-[#F2EFE9] dark:hover:bg-[#2E2D28]/60 transition-colors"
                  title="View wallet & billing"
                >
                  <Wallet2 className="h-3.5 w-3.5 text-[#C84B2A] dark:text-[#E2603C]" strokeWidth={1.75} />
                  <span>{formatGHS(balance)}</span>
                </Link>
                <Link
                  href="/dashboard/billing"
                  className="flex h-full shrink-0 items-center gap-1 whitespace-nowrap border-l border-[#DFDBD2] bg-[#C84B2A] px-2.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-white hover:bg-[#A93A1E] dark:border-[#2E2D28] dark:bg-[#E2603C] dark:text-[#10100E] dark:hover:bg-[#C84B2A] dark:hover:text-white transition-colors"
                  title="Top up wallet balance"
                >
                  <Plus className="h-3 w-3" strokeWidth={2.25} />
                  <span>Top up</span>
                </Link>
              </div>
            )}

            {/* Portal Switcher */}
            {isStaffRole && (
              <Link
                href={admin ? "/dashboard/buy-now" : "/admin"}
                className="hidden sm:inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md border border-[#DFDBD2] bg-white px-2.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#141413] hover:border-[#C84B2A] hover:text-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#F2EFE9] dark:hover:border-[#E2603C] dark:hover:text-[#E2603C] transition-colors"
                title={admin ? "Switch to Merchant View" : "Switch to Admin Panel"}
              >
                <span>{admin ? "Merchant" : "Admin"}</span>
                <ArrowUpRight className="h-3 w-3" strokeWidth={1.75} />
              </Link>
            )}

            <NotificationCenter user={user} admin={admin} announcement={announcement} />

            <div className="hidden sm:flex items-center gap-1.5">
              <ThemeToggle />
              {!admin && <TourLauncherButton />}
            </div>

            {/* User Profile Strip */}
            <div className="hidden sm:flex h-8 items-center gap-1 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-1 dark:border-[#2E2D28] dark:bg-[#22221E]">
              <Link
                href={admin ? "/admin/settings" : "/dashboard/profile"}
                title={admin ? "Account settings" : "My profile"}
                className="flex items-center gap-2 rounded-sm px-1.5 py-0.5 hover:bg-[#EDEAE2] dark:hover:bg-[#2E2D28]/60 transition-colors"
              >
                <Avatar user={user} className="h-5 w-5" />
                <span className="max-w-[110px] truncate text-xs font-semibold text-[#141413] dark:text-[#F2EFE9]">
                  {user.name}
                </span>
                <RoleBadge role={user.role} />
              </Link>

              <button
                onClick={onLogout}
                title="Sign out"
                aria-label="Sign out"
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-sm text-[#5C5A54] hover:bg-[#C84B2A]/10 hover:text-[#C84B2A] dark:text-[#9A968C] dark:hover:bg-[#E2603C]/15 dark:hover:text-[#E2603C] transition-colors cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Workspace Layout: Slim Ruled Sidebar (w-60) + Content */}
      <div className="mx-auto flex w-full max-w-[1600px] flex-1">
        {/* Desktop Left Sidebar Rail (w-60) */}
        <aside className="hidden lg:flex w-60 shrink-0 flex-col border-r border-[#DFDBD2] bg-white dark:border-[#2E2D28] dark:bg-[#181815] px-3 py-5 sticky top-14 h-[calc(100vh-3.5rem)] overflow-y-auto no-scrollbar justify-between">
          <div className="space-y-5">
            {isStaffRole && (
              <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-3 dark:border-[#2E2D28] dark:bg-[#22221E]">
                <div className="flex items-center justify-between font-mono text-[10px] font-medium uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                  <span>Workspace</span>
                  <span className="text-[#C84B2A] dark:text-[#E2603C] font-semibold">
                    {admin ? "ADMIN" : "USER"}
                  </span>
                </div>
                <Link
                  href={admin ? "/dashboard/buy-now" : "/admin"}
                  className="mt-2.5 flex items-center justify-center gap-1.5 rounded-md border border-[#141413] bg-[#141413] px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#F6F4EF] hover:bg-[#C84B2A] hover:border-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#F2EFE9] dark:hover:bg-[#E2603C] dark:hover:border-[#E2603C] dark:hover:text-[#10100E] transition-colors"
                >
                  <span>{admin ? "Merchant View" : "Admin Console"}</span>
                  <ArrowUpRight className="h-3 w-3" strokeWidth={1.75} />
                </Link>
              </div>
            )}

            <AppSidebarNav items={items} admin={admin} />
          </div>

          {/* Sidebar Footer */}
          <div className="pt-4 mt-6 border-t border-[#DFDBD2] dark:border-[#2E2D28] space-y-2 text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
            <div className="flex items-center justify-between">
              <span className="font-display text-sm font-bold tracking-tight text-[#141413] dark:text-[#F2EFE9]">
                okdata<span className="text-[#C84B2A] dark:text-[#E2603C]">.</span>
              </span>
              <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#1F5C45] dark:text-[#4A9E7D]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#1F5C45] dark:bg-[#4A9E7D]" />
                v2.4
              </span>
            </div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
              Ghana Data Dispatch
            </p>
            {supportPhone && <p className="truncate font-mono text-[10px] tabular-nums">{supportPhone}</p>}
            {supportTelegram && <p className="truncate font-mono text-[10px]">{supportTelegram}</p>}
          </div>
        </aside>

        {/* Main Content Viewport */}
        <main className="min-w-0 flex-1 px-4 py-5 sm:px-6 sm:py-6 pb-28 sm:pb-16 flex flex-col justify-between">
          <div>
            {isSecretaryRestricted ? (
              <div className="mx-auto my-16 max-w-md rounded-lg border border-[#B8860B]/40 border-t-2 border-t-[#B8860B] bg-white p-8 text-center dark:bg-[#181815]">
                <Lock className="mx-auto h-9 w-9 text-[#B8860B] dark:text-[#D4A017]" strokeWidth={1.75} />
                <h2 className="mt-3 font-display text-lg font-bold text-[#141413] dark:text-[#F2EFE9]">
                  Page Access Restricted
                </h2>
                <p className="mt-1.5 text-xs text-[#5C5A54] dark:text-[#9A968C] leading-relaxed">
                  Your account does not have access permissions for this section. Contact the system administrator if you need access.
                </p>
                <Link
                  href="/admin"
                  className="mt-5 inline-flex items-center rounded-md bg-[#C84B2A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#A93A1E] dark:bg-[#E2603C] dark:text-[#10100E] transition-colors"
                >
                  Return to Admin Overview
                </Link>
              </div>
            ) : (
              children
            )}
          </div>

          {/* Global Footer */}
          <footer className="mt-12 border-t border-[#DFDBD2] dark:border-[#2E2D28] pt-4 text-xs text-[#5C5A54] dark:text-[#9A968C]">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-2 max-w-7xl mx-auto">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 font-mono text-[11px]">
                <p>{footerText || `okdata © ${new Date().getFullYear()} · Ghana Data Dispatch`}</p>
                <span>/</span>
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
              <a
                href="https://wa.me/233240000000"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#5C5A54] hover:text-[#C84B2A] dark:text-[#9A968C] dark:hover:text-[#E2603C] transition-colors"
              >
                <span>Powered by</span>
                <span className="font-semibold text-[#141413] dark:text-[#F2EFE9]">
                  okdata<span className="text-[#C84B2A] dark:text-[#E2603C]">.</span>
                </span>
              </a>
            </div>
          </footer>
        </main>
      </div>

      {/* Mobile Off-Canvas Slide Drawer */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-[#10100E]/60 transition-opacity"
            onClick={() => setMobileDrawerOpen(false)}
          />

          <div className="fixed inset-y-0 left-0 w-76 max-w-[85vw] bg-white dark:bg-[#181815] flex flex-col justify-between p-4 overflow-y-auto border-r border-[#DFDBD2] dark:border-[#2E2D28]">
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-[#DFDBD2] pb-3.5 dark:border-[#2E2D28]">
                <BrandLogo href={admin ? "/admin" : "/dashboard/buy-now"} size="sm" />
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  aria-label="Close navigation menu"
                  className="rounded-md border border-[#DFDBD2] p-1.5 text-[#5C5A54] hover:text-[#141413] dark:border-[#2E2D28] dark:text-[#9A968C] dark:hover:text-[#F2EFE9]"
                >
                  <X className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>

              <div className="rounded-md border border-[#DFDBD2] bg-[#F6F4EF] p-3 dark:border-[#2E2D28] dark:bg-[#22221E] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Avatar user={user} className="h-8 w-8" />
                    <div className="min-w-0">
                      <p className="font-semibold text-xs truncate text-[#141413] dark:text-[#F2EFE9]">
                        {user.name}
                      </p>
                      <RoleBadge role={user.role} className="mt-0.5 inline-block" />
                    </div>
                  </div>
                  <ThemeToggle />
                </div>

                {!admin && (
                  <div className="flex items-center justify-between border-t border-[#DFDBD2] pt-2.5 dark:border-[#2E2D28]">
                    <div>
                      <span className="font-mono text-[9px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                        Balance
                      </span>
                      <p className="font-mono text-sm font-semibold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                        {formatGHS(balance)}
                      </p>
                    </div>
                    <Link
                      href="/dashboard/billing"
                      onClick={() => setMobileDrawerOpen(false)}
                      className="rounded-md bg-[#C84B2A] px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-white dark:bg-[#E2603C] dark:text-[#10100E]"
                    >
                      Top up
                    </Link>
                  </div>
                )}
              </div>

              {isStaffRole && (
                <Link
                  href={admin ? "/dashboard/buy-now" : "/admin"}
                  onClick={() => setMobileDrawerOpen(false)}
                  className="flex items-center justify-between rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-3 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#141413] dark:border-[#2E2D28] dark:bg-[#22221E] dark:text-[#F2EFE9]"
                >
                  <span>{admin ? "Merchant View" : "Admin Console"}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#C84B2A] dark:text-[#E2603C]" strokeWidth={1.75} />
                </Link>
              )}

              <AppSidebarNav items={items} admin={admin} onNavigate={() => setMobileDrawerOpen(false)} />
            </div>

            <div className="pt-4 border-t border-[#DFDBD2] dark:border-[#2E2D28] mt-6 space-y-2.5">
              <button
                onClick={onLogout}
                className="flex w-full items-center justify-center gap-2 rounded-md border border-[#C84B2A]/40 bg-[#C84B2A]/10 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#C84B2A] hover:bg-[#C84B2A]/15 dark:border-[#E2603C]/40 dark:bg-[#E2603C]/10 dark:text-[#E2603C] transition cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} />
                Sign Out
              </button>
              <p className="text-center font-mono text-[10px] text-[#5C5A54] dark:text-[#9A968C]">
                okdata<span className="text-[#C84B2A] dark:text-[#E2603C]">.</span> Ghana Data Dispatch
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Quick Action Navigation Dock */}
      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#DFDBD2] bg-white px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] dark:border-[#2E2D28] dark:bg-[#181815] lg:hidden">
        <div className="flex items-center justify-around">
          <Link
            href={admin ? "/admin" : "/dashboard/buy-now"}
            className={cn(
              "flex flex-col items-center gap-1 px-2 py-1 text-[#5C5A54] dark:text-[#9A968C]",
              isActive(pathname, admin ? "/admin" : "/dashboard/buy-now") &&
                "text-[#C84B2A] dark:text-[#E2603C] font-semibold"
            )}
          >
            {admin ? (
              <LayoutGrid className="h-4 w-4" strokeWidth={1.75} />
            ) : (
              <Zap className="h-4 w-4" strokeWidth={1.75} />
            )}
            <span className="font-mono text-[10px] uppercase tracking-wide">
              {admin ? "Console" : "Buy"}
            </span>
          </Link>

          {!admin && (
            <Link
              href="/dashboard/storefront"
              className={cn(
                "flex flex-col items-center gap-1 px-2 py-1 text-[#5C5A54] dark:text-[#9A968C]",
                isActive(pathname, "/dashboard/storefront") &&
                  "text-[#C84B2A] dark:text-[#E2603C] font-semibold"
              )}
            >
              <Store className="h-4 w-4" strokeWidth={1.75} />
              <span className="font-mono text-[10px] uppercase tracking-wide">Shop</span>
            </Link>
          )}

          <Link
            href={admin ? "/admin/orders" : "/dashboard/orders"}
            className={cn(
              "relative flex flex-col items-center gap-1 px-2 py-1 text-[#5C5A54] dark:text-[#9A968C]",
              isActive(pathname, admin ? "/admin/orders" : "/dashboard/orders") &&
                "text-[#C84B2A] dark:text-[#E2603C] font-semibold"
            )}
          >
            <ListOrdered className="h-4 w-4" strokeWidth={1.75} />
            <span className="font-mono text-[10px] uppercase tracking-wide">Orders</span>
            {badges[admin ? "/admin/orders" : "/dashboard/orders"]?.count > 0 && (
              <span className="absolute top-0.5 right-2 h-1.5 w-1.5 rounded-full bg-[#C84B2A] dark:bg-[#E2603C]" />
            )}
          </Link>

          <Link
            href={admin ? "/admin/wallets" : "/dashboard/billing"}
            className={cn(
              "flex flex-col items-center gap-1 px-2 py-1 text-[#5C5A54] dark:text-[#9A968C]",
              isActive(pathname, admin ? "/admin/wallets" : "/dashboard/billing") &&
                "text-[#C84B2A] dark:text-[#E2603C] font-semibold"
            )}
          >
            <Wallet2 className="h-4 w-4" strokeWidth={1.75} />
            <span className="font-mono text-[10px] uppercase tracking-wide">
              {admin ? "Wallets" : "Ledger"}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            className="flex flex-col items-center gap-1 px-2 py-1 text-[#5C5A54] dark:text-[#9A968C]"
          >
            <Menu className="h-4 w-4" strokeWidth={1.75} />
            <span className="font-mono text-[10px] uppercase tracking-wide">Menu</span>
          </button>
        </div>
      </div>

      <SystemChatWidget user={user} />
      {!admin && <UserWalkthrough userName={user.name} />}
    </div>
  );
}
