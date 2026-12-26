"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Store, Package, Settings, Wallet, MessageSquare, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const SUBNAV_ITEMS = [
  { href: "/dashboard/storefront", label: "Overview", icon: Store, exact: true },
  { href: "/dashboard/storefront/products", label: "Pricing Engine", icon: Package },
  { href: "/dashboard/storefront/settings", label: "Store Identity", icon: Settings },
  { href: "/dashboard/storefront/reviews", label: "Customer Reviews", icon: MessageSquare },
  { href: "/dashboard/storefront/wallet", label: "Settlement & Payouts", icon: Wallet },
];

export function StorefrontSubnav() {
  const pathname = usePathname();
  const [pendingHref, setPendingHref] = React.useState<string | null>(null);

  React.useEffect(() => {
    setPendingHref(null);
  }, [pathname]);

  React.useEffect(() => {
    if (!pendingHref) return;
    const timer = setTimeout(() => setPendingHref(null), 8000);
    return () => clearTimeout(timer);
  }, [pendingHref]);

  return (
    <nav
      aria-label="Storefront navigation"
      className="flex items-center gap-1 overflow-x-auto no-scrollbar border-b border-[#DFDBD2] dark:border-[#2E2D28]"
    >
      {SUBNAV_ITEMS.map((item) => {
        const active = item.exact
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(`${item.href}/`);
        const isPending = pendingHref === item.href;
        const Icon = item.icon;

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            onClick={(e) => {
              if (active) return;
              if (pendingHref) {
                e.preventDefault();
                return;
              }
              setPendingHref(item.href);
            }}
            className={cn(
              "relative flex items-center gap-2 whitespace-nowrap shrink-0 px-3.5 sm:px-4 py-3 text-xs font-mono uppercase tracking-wider transition-colors -mb-px border-b-2",
              active
                ? "border-[#C84B2A] dark:border-[#E2603C] text-[#141413] dark:text-[#F2EFE9] font-semibold"
                : isPending
                ? "border-transparent text-[#141413] dark:text-[#F2EFE9] opacity-70 animate-pulse"
                : "border-transparent text-[#5C5A54] dark:text-[#9A968C] hover:text-[#141413] dark:hover:text-[#F2EFE9] hover:border-[#DFDBD2] dark:hover:border-[#2E2D28]"
            )}
          >
            {isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#C84B2A] dark:text-[#E2603C]" strokeWidth={1.75} />
            ) : (
              <Icon
                className={cn(
                  "h-3.5 w-3.5",
                  active
                    ? "text-[#C84B2A] dark:text-[#E2603C]"
                    : "text-[#5C5A54] dark:text-[#9A968C]"
                )}
                strokeWidth={1.75}
              />
            )}
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
