import { getCurrentUser } from "@/lib/auth";
import { canAccessDeveloperApi } from "@/lib/types";
import { Lock, ShieldOff } from "lucide-react";
import Link from "next/link";

export default async function ApiDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  if (!user || !canAccessDeveloperApi(user.role, user.referredById)) {
    const isSubAgent = Boolean(user?.referredById);
    return (
      <div className="flex min-h-[70vh] items-center justify-center px-4">
        <div className="w-full max-w-md rounded-lg border border-[#DFDBD2] bg-[#FFFFFF] p-8 text-center dark:border-[#2E2D28] dark:bg-[#181815]">
          <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-md border border-[#C84B2A]/30 bg-[#C84B2A]/10 text-[#C84B2A] dark:border-[#E2603C]/30 dark:bg-[#E2603C]/10 dark:text-[#E2603C]">
            <Lock className="h-5 w-5" strokeWidth={1.75} />
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#C84B2A]/30 bg-[#C84B2A]/10 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#C84B2A] dark:border-[#E2603C]/30 dark:bg-[#E2603C]/10 dark:text-[#E2603C]">
            <ShieldOff className="h-3 w-3" strokeWidth={1.75} />
            Tier Access Restricted
          </span>

          <h2 className="mt-4 font-display text-2xl font-bold tracking-tight text-[#141413] dark:text-[#F2EFE9]">
            Developer API Gateway
          </h2>
          <p className="mt-2 font-sans text-xs leading-relaxed text-[#5C5A54] dark:text-[#9A968C]">
            {isSubAgent
              ? "As a sub-agent under a partner wholesale account, direct developer API provisioning is not available."
              : (
                <>
                  Direct API provisioning and carrier webhook keys are reserved for{" "}
                  <strong className="font-semibold text-[#141413] dark:text-[#F2EFE9]">Agent</strong> and{" "}
                  <strong className="font-semibold text-[#141413] dark:text-[#F2EFE9]">Reseller</strong> accounts.
                </>
              )}
          </p>

          <div className="mt-6 space-y-3 border-t border-dashed border-[#DFDBD2] pt-5 dark:border-[#2E2D28]">
            <Link
              href="/dashboard/buy-now"
              className="flex w-full items-center justify-center gap-2 rounded-md bg-[#C84B2A] py-2.5 text-xs font-semibold text-white transition hover:bg-[#B03E20] dark:bg-[#E2603C] dark:hover:bg-[#CC5130]"
            >
              Return to Dispatch Terminal
            </Link>
            <p className="font-mono text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
              Contact okdata administration to elevate API permissions.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
