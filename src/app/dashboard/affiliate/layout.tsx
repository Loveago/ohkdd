import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Lock, ShieldOff } from "lucide-react";
import Link from "next/link";

export default async function AffiliateDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  // Sub-agents do NOT have access to the affiliate network page
  if (user.referredById) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center px-4">
        <div className="w-full max-w-md rounded-lg border border-[#DFDBD2] border-t-2 border-t-[#C84B2A] bg-white p-8 text-center dark:border-[#2E2D28] dark:border-t-[#E2603C] dark:bg-[#181815]">
          <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-md border border-[#C84B2A]/30 bg-[#C84B2A]/10 text-[#C84B2A] dark:text-[#E2603C]">
            <Lock strokeWidth={1.75} className="h-6 w-6" />
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#C84B2A]/30 bg-[#C84B2A]/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#A93A1E] dark:text-[#E2603C]">
            <ShieldOff strokeWidth={1.75} className="h-3 w-3" />
            Tier Access Restricted
          </span>

          <h2 className="mt-4 font-display text-2xl font-bold tracking-tight text-[#141413] dark:text-[#F2EFE9]">
            Affiliate Network Unavailable
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-[#5C5A54] dark:text-[#9A968C]">
            As a sub-agent registered under a partner wholesale account, you do not have permission to manage an affiliate network or create sub-affiliate accounts.
          </p>

          <div className="mt-6">
            <Link
              href="/dashboard"
              className="flex w-full items-center justify-center gap-2 rounded-md bg-[#C84B2A] py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#A93A1E] dark:bg-[#E2603C] dark:text-[#10100E] dark:hover:bg-[#C84B2A] transition"
            >
              Return to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
