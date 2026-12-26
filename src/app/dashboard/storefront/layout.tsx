import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { canAccessStorefront } from "@/lib/types";
import { StorefrontSubnav } from "@/components/storefront/storefront-subnav";
import { Lock, ShieldOff } from "lucide-react";
import Link from "next/link";

/**
 * Auth + role gate for every /dashboard/storefront page.
 * Only RESELLER, AGENT, ADMIN, and MANAGER accounts can access storefronts.
 */
export default async function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  if (!canAccessStorefront(user.role)) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center px-4">
        <div className="w-full max-w-md rounded-lg border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] p-8 text-center">
          {/* Icon */}
          <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-md border border-red-700/30 dark:border-red-400/35 bg-red-700/10 dark:bg-red-500/15 text-red-700 dark:text-red-400">
            <Lock className="h-6 w-6" strokeWidth={1.75} />
          </div>

          {/* Badge */}
          <span className="inline-flex items-center gap-1.5 rounded-md border border-red-700/30 dark:border-red-400/35 bg-red-700/10 dark:bg-red-500/15 px-2.5 py-0.5 text-[10px] font-mono font-semibold uppercase tracking-wider text-red-700 dark:text-red-400">
            <ShieldOff className="h-3 w-3" strokeWidth={1.75} />
            Tier Access Restricted
          </span>

          <h2 className="mt-4 text-xl font-display font-semibold tracking-tight text-[#141413] dark:text-[#F2EFE9]">
            Reseller Storefront Studio
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-[#5C5A54] dark:text-[#9A968C]">
            Public Storefronts and automated retail clearance are reserved for{" "}
            <strong className="text-[#141413] dark:text-[#F2EFE9]">Agent</strong> and{" "}
            <strong className="text-[#141413] dark:text-[#F2EFE9]">Reseller</strong> tier accounts on{" "}
            <span className="font-mono font-medium text-[#141413] dark:text-[#F2EFE9]">
              okdata<span className="text-[#C84B2A] dark:text-[#E2603C]">.</span>
            </span>
          </p>

          <div className="mt-6 space-y-3 border-t border-dashed border-[#DFDBD2] dark:border-[#2E2D28] pt-5">
            <Link
              href="/dashboard/buy-now"
              className="flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[#C84B2A] dark:bg-[#E2603C] text-[11px] font-mono uppercase tracking-wider font-medium text-[#FFFFFF] hover:bg-[#B23F22] dark:hover:bg-[#D15230] transition-colors"
            >
              Return to Data Dispatch
            </Link>
            <p className="text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
              Contact administration to elevate your merchant tier.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <StorefrontSubnav />
      {children}
    </div>
  );
}
