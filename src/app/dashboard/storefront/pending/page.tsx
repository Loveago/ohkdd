import Link from "next/link";
import { redirect } from "next/navigation";
import { Clock, XCircle, Store } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getStorefrontForUser } from "@/lib/storefront";

/** Application status page while a store is PENDING or REJECTED. */
export default async function StorePendingPage() {
  const user = await requireUser();
  const storefront = await getStorefrontForUser(user.id);
  if (!storefront || storefront.status === "NOT_ENABLED") {
    redirect("/dashboard/storefront/apply");
  }
  if (storefront.status === "ENABLED" || storefront.status === "SUSPENDED") {
    redirect("/dashboard/storefront");
  }

  const pending = storefront.status === "PENDING";

  return (
    <div className="mx-auto max-w-lg space-y-5 py-8">
      <div className="rounded-lg border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] p-8 text-center">
        <span
          className={`mx-auto inline-flex h-12 w-12 items-center justify-center rounded-md border ${
            pending
              ? "border-[#B8860B]/35 dark:border-[#D4A22A]/40 bg-[#B8860B]/10 dark:bg-[#D4A22A]/12 text-[#8F6706] dark:text-[#D4A22A]"
              : "border-red-700/30 dark:border-red-400/35 bg-red-700/10 dark:bg-red-500/15 text-red-700 dark:text-red-400"
          }`}
        >
          {pending ? (
            <Clock className="h-6 w-6 animate-pulse" strokeWidth={1.75} />
          ) : (
            <XCircle className="h-6 w-6" strokeWidth={1.75} />
          )}
        </span>

        <h1 className="mt-5 text-xl font-display font-semibold text-[#141413] dark:text-[#F2EFE9] tracking-tight">
          {pending ? "Application Under Review" : "Application Not Approved"}
        </h1>

        <p className="mt-2 text-xs text-[#5C5A54] dark:text-[#9A968C] leading-relaxed max-w-md mx-auto">
          {pending
            ? `Our operations team is currently reviewing “${storefront.name}”. Once verified, your public storefront domain and automated USSD routing will activate immediately.`
            : storefront.rejectionNote
              ? `“${storefront.name}” was not approved. Feedback: ${storefront.rejectionNote}`
              : `“${storefront.name}” was not approved.`}
        </p>

        {pending && (
          <div className="mx-auto mt-6 inline-flex items-center gap-2 rounded-md border border-[#B8860B]/35 dark:border-[#D4A22A]/40 bg-[#B8860B]/10 dark:bg-[#D4A22A]/12 px-3 py-1.5 text-[10px] font-mono font-semibold uppercase tracking-wider text-[#8F6706] dark:text-[#D4A22A]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#B8860B] dark:bg-[#D4A22A] animate-pulse" />
            Queue Status: Pending Verification
          </div>
        )}
      </div>

      {pending ? (
        <p className="text-center text-xs text-[#5C5A54] dark:text-[#9A968C]">
          Need adjustments prior to clearance? Contact okdata support via WhatsApp.
        </p>
      ) : (
        <Link
          href="/dashboard/storefront/apply"
          className="flex h-10 items-center justify-center gap-2 rounded-md bg-[#C84B2A] dark:bg-[#E2603C] text-[11px] font-mono uppercase tracking-wider font-medium text-[#FFFFFF] hover:bg-[#B23F22] dark:hover:bg-[#D15230] transition-colors"
        >
          <Store className="h-4 w-4" strokeWidth={1.75} />
          Update &amp; Resubmit Application
        </Link>
      )}
    </div>
  );
}
