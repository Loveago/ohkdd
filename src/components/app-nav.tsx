"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutGrid,
  Package2,
  BarChart2,
  ReceiptText,
  Terminal,
  Users2,
  SlidersHorizontal,
  ListOrdered,
  FileText,
  Sun,
  Moon,
  Send,
  UserRound,
  Store,
  KeyRound,
  AlertOctagon,
  FileSpreadsheet,
  BadgeCheck,
  ShieldAlert,
  ChevronDown,
  Activity,
  MessageSquareText,
  Landmark,
  Wallet2,
  GitBranch,
  Zap,
} from "lucide-react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

export type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  /** Renders a live record-count badge next to the label. */
  badge?: boolean;
  /** Hidden from the desktop tab bar (still reachable on mobile and by URL). */
  mobileOnly?: boolean;
};

export interface NavSection {
  title: string;
  items: NavItem[];
}

/**
 * Plain-data variant of NavItem safe to pass from Server Components to Client
 * Components — icons are referenced by name and resolved client-side via
 * resolveNavIcon (component references cannot cross the RSC boundary).
 */
export type ExtraNavItem = {
  href: string;
  label: string;
  icon?: NavIconName;
  badge?: boolean;
  mobileOnly?: boolean;
};

/** Icons selectable by name for ExtraNavItem entries. */
const extraIconRegistry = {
  store: Store,
  user: UserRound,
  package: Package2,
  receipt: ReceiptText,
  wallet: Wallet2,
} satisfies Record<string, React.ComponentType<{ className?: string; strokeWidth?: number }>>;

export type NavIconName = keyof typeof extraIconRegistry;

export function resolveNavIcon(name: NavIconName | undefined): React.ComponentType<{
  className?: string;
  strokeWidth?: number;
}> {
  return name && name in extraIconRegistry
    ? extraIconRegistry[name as NavIconName]
    : extraIconRegistry.store;
}

export const userNav: NavItem[] = [
  { href: "/dashboard/buy-now", label: "Buy Now", icon: Zap },
  { href: "/dashboard/send", label: "Bulk Order", icon: Send },
  { href: "/dashboard/orders", label: "Orders", icon: ListOrdered, badge: true },
  { href: "/dashboard/not-received", label: "Order Reports", icon: AlertOctagon },
  { href: "/dashboard/affiliate", label: "Affiliate Network", icon: GitBranch },
  { href: "/dashboard/billing", label: "Billing", icon: ReceiptText },
  { href: "/dashboard/transactions", label: "Transactions", icon: Wallet2 },
  { href: "/dashboard/mtn-verification", label: "MTN Verification", icon: BadgeCheck },
  { href: "/dashboard/api", label: "API", icon: Terminal },
  { href: "/dashboard/packages", label: "Packages", icon: Package2 },
  { href: "/dashboard/reports", label: "Reports", icon: BarChart2 },
  { href: "/dashboard/profile", label: "Profile", icon: UserRound, mobileOnly: true },
];

export const adminNav: NavItem[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutGrid },
  { href: "/admin/orders", label: "Orders", icon: ListOrdered, badge: true },
  { href: "/admin/order-api-logs", label: "Order API Logs", icon: Activity },
  { href: "/admin/mtn-verification", label: "MTN Verification", icon: ShieldAlert },
  { href: "/admin/exports", label: "Exports", icon: FileSpreadsheet },
  { href: "/admin/delivery-reports", label: "Not Received", icon: AlertOctagon, badge: true },
  { href: "/admin/users", label: "Users", icon: Users2 },
  { href: "/admin/affiliates", label: "Affiliate Network", icon: GitBranch },
  { href: "/admin/wallets", label: "User Wallets", icon: Wallet2 },
  { href: "/admin/chat", label: "Support Chat", icon: MessageSquareText },
  { href: "/admin/users/signup-codes", label: "Signup Codes", icon: KeyRound },
  { href: "/admin/storefronts", label: "Storefronts", icon: Store, badge: true },
  { href: "/admin/storefronts/withdrawals", label: "Withdrawals", icon: Landmark, badge: true },
  { href: "/admin/packages", label: "Packages", icon: Package2 },
  { href: "/admin/pricing", label: "Pricing", icon: ReceiptText },
  { href: "/admin/billing", label: "Billing", icon: ReceiptText },
  { href: "/admin/reports", label: "Reports", icon: BarChart2 },
  { href: "/admin/api", label: "API", icon: Terminal },
  { href: "/admin/settings", label: "Settings", icon: SlidersHorizontal },
  { href: "/admin/audit-logs", label: "Audit Logs", icon: FileText },
];

export function groupUserNav(items: NavItem[]): NavSection[] {
  const opsHrefs = ["/dashboard/buy-now", "/dashboard/send", "/dashboard/orders", "/dashboard/not-received"];
  const affHrefs = ["/dashboard/affiliate"];
  const finHrefs = ["/dashboard/billing", "/dashboard/transactions"];
  const storeHrefs = ["/dashboard/storefront", "/dashboard/storefront/apply"];
  const telHrefs = ["/dashboard/mtn-verification", "/dashboard/api", "/dashboard/packages", "/dashboard/reports"];
  const accHrefs = ["/dashboard/profile"];

  const ops = items.filter((i) => opsHrefs.includes(i.href));
  const aff = items.filter((i) => affHrefs.includes(i.href));
  const fin = items.filter((i) => finHrefs.includes(i.href));
  const store = items.filter((i) => storeHrefs.includes(i.href));
  const tel = items.filter((i) => telHrefs.includes(i.href));
  const acc = items.filter((i) => accHrefs.includes(i.href));
  const others = items.filter(
    (i) =>
      !opsHrefs.includes(i.href) &&
      !affHrefs.includes(i.href) &&
      !finHrefs.includes(i.href) &&
      !storeHrefs.includes(i.href) &&
      !telHrefs.includes(i.href) &&
      !accHrefs.includes(i.href)
  );

  const sections: NavSection[] = [];
  if (ops.length > 0) sections.push({ title: "Dispatch", items: ops });
  if (aff.length > 0) sections.push({ title: "Network", items: aff });
  if (fin.length > 0) sections.push({ title: "Ledger", items: fin });
  if (store.length > 0) sections.push({ title: "Storefront", items: store });
  if (tel.length > 0) sections.push({ title: "Telecom", items: tel });
  if (others.length > 0) sections.push({ title: "More", items: others });
  if (acc.length > 0) sections.push({ title: "Account", items: acc });
  return sections;
}

export function groupAdminNav(items: NavItem[]): NavSection[] {
  const overviewHrefs = ["/admin", "/admin/reports"];
  const ordersHrefs = ["/admin/orders", "/admin/order-api-logs", "/admin/delivery-reports", "/admin/exports"];
  const usersHrefs = [
    "/admin/users",
    "/admin/affiliates",
    "/admin/wallets",
    "/admin/chat",
    "/admin/users/signup-codes",
    "/admin/storefronts",
    "/admin/storefronts/withdrawals",
  ];
  const systemHrefs = [
    "/admin/packages",
    "/admin/pricing",
    "/admin/billing",
    "/admin/mtn-verification",
    "/admin/api",
    "/admin/settings",
    "/admin/audit-logs",
  ];

  const overview = items.filter((i) => overviewHrefs.includes(i.href));
  const orders = items.filter((i) => ordersHrefs.includes(i.href));
  const users = items.filter((i) => usersHrefs.includes(i.href));
  const system = items.filter((i) => systemHrefs.includes(i.href));
  const others = items.filter(
    (i) =>
      !overviewHrefs.includes(i.href) &&
      !ordersHrefs.includes(i.href) &&
      !usersHrefs.includes(i.href) &&
      !systemHrefs.includes(i.href)
  );

  const sections: NavSection[] = [];
  if (overview.length > 0) sections.push({ title: "Console", items: overview });
  if (orders.length > 0) sections.push({ title: "Dispatch & Logs", items: orders });
  if (users.length > 0) sections.push({ title: "Operators", items: users });
  if (system.length > 0) sections.push({ title: "Switch Engine", items: system });
  if (others.length > 0) sections.push({ title: "Other Tools", items: others });
  return sections;
}

export function isActive(pathname: string, href: string) {
  if (href === "/dashboard" || href === "/admin" || href === "/admin/storefronts") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Crisp rectangular segmented [Light | Dark] theme switch.
 * No glowing pills — hairline bordered architectural control.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  const isDark = mounted ? resolvedTheme === "dark" || theme === "dark" : false;

  return (
    <div
      role="group"
      aria-label="Theme mode"
      className={cn(
        "inline-flex h-8 shrink-0 items-center rounded-md border border-[#DFDBD2] bg-[#EDEAE2] p-0.5 dark:border-[#2E2D28] dark:bg-[#22221E]",
        className
      )}
    >
      <button
        type="button"
        onClick={() => mounted && setTheme("light")}
        aria-pressed={!isDark}
        aria-label="Light mode"
        title="Light mode"
        className={cn(
          "inline-flex h-full items-center gap-1 rounded-[4px] px-2 font-mono text-[10px] font-medium uppercase tracking-wider transition-colors cursor-pointer",
          !isDark
            ? "bg-white text-[#141413] border border-[#DFDBD2] dark:bg-[#181815] dark:text-[#F2EFE9] dark:border-[#2E2D28]"
            : "border border-transparent text-[#5C5A54] hover:text-[#141413] dark:text-[#9A968C] dark:hover:text-[#F2EFE9]"
        )}
      >
        <Sun className="h-3 w-3 shrink-0" strokeWidth={1.75} />
        <span className="hidden xl:inline">Light</span>
      </button>
      <button
        type="button"
        onClick={() => mounted && setTheme("dark")}
        aria-pressed={isDark}
        aria-label="Dark mode"
        title="Dark mode"
        className={cn(
          "inline-flex h-full items-center gap-1 rounded-[4px] px-2 font-mono text-[10px] font-medium uppercase tracking-wider transition-colors cursor-pointer",
          isDark
            ? "bg-[#181815] text-[#F2EFE9] border border-[#2E2D28]"
            : "border border-transparent text-[#5C5A54] hover:text-[#141413] dark:text-[#9A968C] dark:hover:text-[#F2EFE9]"
        )}
      >
        <Moon className="h-3 w-3 shrink-0" strokeWidth={1.75} />
        <span className="hidden xl:inline">Dark</span>
      </button>
    </div>
  );
}

export interface NavBadgeData {
  count: number;
  label?: string;
  variant?: "brand" | "warning" | "danger";
}

/** Hook to fetch and synchronize navigation badge counters for both admin and regular users. */
export function useNavBadges(admin?: boolean): Record<string, NavBadgeData> {
  const pathname = usePathname();
  const isAdmin = admin ?? pathname.startsWith("/admin");
  const [badges, setBadges] = React.useState<Record<string, NavBadgeData>>({});

  const refresh = React.useCallback(async () => {
    try {
      if (isAdmin) {
        const res = await fetch("/api/admin/nav-counts", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          setBadges({
            "/admin/orders": {
              count: typeof data.pendingOrders === "number" ? data.pendingOrders : 0,
              label: "pending orders",
              variant: "warning",
            },
            "/admin/delivery-reports": {
              count: typeof data.underReviewReports === "number" ? data.underReviewReports : 0,
              label: "under review",
              variant: "danger",
            },
            "/admin/storefronts/withdrawals": {
              count: typeof data.pendingWithdrawals === "number" ? data.pendingWithdrawals : 0,
              label: "pending withdrawals",
              variant: "warning",
            },
            "/admin/storefronts": {
              count: typeof data.pendingWithdrawals === "number" ? data.pendingWithdrawals : 0,
              label: "pending withdrawals",
              variant: "warning",
            },
            "/admin/mtn-verification": {
              count: typeof data.pendingMtn === "number" ? data.pendingMtn : 0,
              label: "pending verification",
              variant: "warning",
            },
          });
        }
      } else {
        const res = await fetch("/api/orders?pageSize=1", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          const inFlight = typeof data.queueTotal === "number" ? data.queueTotal : 0;
          setBadges({
            "/dashboard/orders": {
              count: inFlight,
              label: "orders in processing",
              variant: "brand",
            },
          });
        }
      }
    } catch {
      // ignore network errors
    }
  }, [isAdmin]);

  React.useEffect(() => {
    refresh();

    const interval = setInterval(refresh, 30000);
    const onUpdate = () => refresh();

    window.addEventListener("nav-counts-update", onUpdate);
    window.addEventListener("focus", onUpdate);

    return () => {
      clearInterval(interval);
      window.removeEventListener("nav-counts-update", onUpdate);
      window.removeEventListener("focus", onUpdate);
    };
  }, [refresh]);

  return badges;
}

/** Legacy hook kept for backward compatibility */
export function useSentOrdersCount() {
  const badges = useNavBadges(false);
  return badges["/dashboard/orders"]?.count ?? null;
}

/**
 * Architectural ruled sidebar navigation with uppercase mono section headers
 * and vermilion border-l-2 active indicator.
 */
export function AppSidebarNav({
  items,
  admin,
  onNavigate,
  className,
}: {
  items: NavItem[];
  admin?: boolean;
  onNavigate?: () => void;
  className?: string;
}) {
  const pathname = usePathname();
  const isAdmin = admin ?? pathname.startsWith("/admin");
  const badges = useNavBadges(isAdmin);
  const sections = isAdmin ? groupAdminNav(items) : groupUserNav(items);

  return (
    <nav className={cn("space-y-5 text-xs", className)} aria-label="Sidebar Navigation">
      {sections.map((section, idx) => (
        <div
          key={section.title}
          className={cn(
            "space-y-1",
            idx > 0 && "pt-4 border-t border-[#DFDBD2] dark:border-[#2E2D28]"
          )}
        >
          <div className="px-2.5 pb-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#5C5A54] dark:text-[#9A968C]">
            {section.title}
          </div>
          <div className="space-y-0.5">
            {section.items.map((item) => {
              const active = isActive(pathname, item.href);
              const badge = badges[item.href];
              const hasCount = item.badge && badge && badge.count > 0;
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group relative flex items-center justify-between border-l-2 px-2.5 py-2 font-medium transition-colors rounded-r-md",
                    active
                      ? "border-[#C84B2A] bg-[#EDEAE2]/80 text-[#141413] font-semibold dark:border-[#E2603C] dark:bg-[#22221E] dark:text-[#F2EFE9]"
                      : "border-transparent text-[#5C5A54] hover:bg-[#EDEAE2]/50 hover:text-[#141413] dark:text-[#9A968C] dark:hover:bg-[#22221E]/60 dark:hover:text-[#F2EFE9]"
                  )}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      strokeWidth={1.75}
                      className={cn(
                        "h-4 w-4 shrink-0 transition-colors",
                        active
                          ? "text-[#C84B2A] dark:text-[#E2603C]"
                          : "text-[#5C5A54] group-hover:text-[#141413] dark:text-[#9A968C] dark:group-hover:text-[#F2EFE9]"
                      )}
                    />
                    <span className="truncate">{item.label}</span>
                  </div>

                  {hasCount && (
                    <span
                      className={cn(
                        "ml-2 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-sm px-1.5 font-mono text-[10px] font-semibold tabular-nums",
                        badge.variant === "danger"
                          ? "bg-[#C84B2A] text-white dark:bg-[#E2603C] dark:text-[#10100E]"
                          : badge.variant === "warning"
                          ? "bg-[#B8860B]/15 text-[#8A6508] border border-[#B8860B]/30 dark:bg-[#B8860B]/20 dark:text-[#E6B84C] dark:border-[#B8860B]/40"
                          : "bg-[#141413] text-[#F6F4EF] dark:bg-[#F2EFE9] dark:text-[#10100E]"
                      )}
                      title={`${badge.count} ${badge.label ?? ""}`}
                    >
                      {badge.count > 999 ? `${Math.floor(badge.count / 1000)}k` : badge.count}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}

/** Legacy TopTabs kept for backward compatibility if needed */
export function TopTabs({
  items,
  admin,
  className,
}: {
  items: NavItem[];
  admin?: boolean;
  className?: string;
}) {
  const pathname = usePathname();
  const isAdmin = admin ?? pathname.startsWith("/admin");
  const badges = useNavBadges(isAdmin);

  return (
    <div className={cn("relative flex items-center w-full min-w-0 overflow-x-auto no-scrollbar py-1 gap-1", className)}>
      {items.map((item) => {
        const active = isActive(pathname, item.href);
        const badge = badges[item.href];
        const hasCount = item.badge && badge && badge.count > 0;
        const Icon = item.icon;

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border px-3 text-xs font-medium transition-colors",
              active
                ? "border-[#C84B2A] bg-[#EDEAE2] text-[#141413] font-semibold dark:border-[#E2603C] dark:bg-[#22221E] dark:text-[#F2EFE9]"
                : "border-transparent text-[#5C5A54] hover:border-[#DFDBD2] hover:bg-[#EDEAE2]/60 hover:text-[#141413] dark:text-[#9A968C] dark:hover:border-[#2E2D28] dark:hover:bg-[#22221E] dark:hover:text-[#F2EFE9]"
            )}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
            <span>{item.label}</span>
            {hasCount && (
              <span className="ml-1 inline-flex h-4 min-w-4 items-center justify-center rounded-sm bg-[#C84B2A] px-1 font-mono text-[9px] font-semibold tabular-nums text-white dark:bg-[#E2603C] dark:text-[#10100E]">
                {badge.count}
              </span>
            )}
          </Link>
        );
      })}
    </div>
  );
}

/** Legacy MobileSelectNav kept for backward compatibility */
export function MobileSelectNav({
  items,
  isAdminRole,
  currentIsAdmin,
  className,
}: {
  items: NavItem[];
  isAdminRole?: boolean;
  currentIsAdmin?: boolean;
  className?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const current = items.find((i) => isActive(pathname, i.href))?.href ?? "";
  const badges = useNavBadges(currentIsAdmin);

  return (
    <div className={cn("relative", className)}>
      <select
        value={current}
        onChange={(e) => router.push(e.target.value)}
        aria-label="Navigate to page"
        className="h-10 w-full appearance-none rounded-md border border-[#DFDBD2] bg-white px-3 pr-9 text-xs font-semibold text-[#141413] focus:outline-none focus-visible:border-[#C84B2A] dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#F2EFE9] dark:focus-visible:border-[#E2603C]"
      >
        <optgroup label={currentIsAdmin ? "Admin Navigation" : "Dashboard Pages"}>
          {items.map((item) => {
            const badge = badges[item.href];
            const badgeSuffix = badge && badge.count > 0 ? ` (${badge.count})` : "";
            return (
              <option key={item.href} value={item.href}>
                {item.label}{badgeSuffix}
              </option>
            );
          })}
        </optgroup>
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C84B2A] dark:text-[#E2603C]" strokeWidth={1.75} />
    </div>
  );
}
