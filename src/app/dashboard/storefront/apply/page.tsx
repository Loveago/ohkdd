import { redirect } from "next/navigation";
import { Store } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getStorefrontForUser, isOwnedStorefrontStatus } from "@/lib/storefront";
import { StoreApplyForm } from "./apply-form";

/**
 * User-side store application (§4): the user only enters their store name —
 * an admin reviews and approves before the store goes live.
 */
export default async function StoreApplyPage() {
  const user = await requireUser();
  const storefront = await getStorefrontForUser(user.id);
  if (storefront && isOwnedStorefrontStatus(storefront.status)) {
    redirect("/dashboard/storefront");
  }
  if (storefront?.status === "PENDING") {
    redirect("/dashboard/storefront/pending");
  }

  return (
    <div className="mx-auto max-w-lg space-y-6 py-4">
      <header className="space-y-2 border-b border-[#DFDBD2] dark:border-[#2E2D28] pb-5">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#C84B2A]/30 dark:border-[#E2603C]/35 bg-[#C84B2A]/10 dark:bg-[#E2603C]/12 text-[#C84B2A] dark:text-[#E2603C]">
            <Store className="h-5 w-5" strokeWidth={1.75} />
          </span>
          <div>
            <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C]">
              okdata<span className="text-[#C84B2A] dark:text-[#E2603C]">.</span> Reseller Partnership
            </span>
            <h1 className="text-2xl font-display font-semibold text-[#141413] dark:text-[#F2EFE9] tracking-tight">
              Open Your Storefront
            </h1>
          </div>
        </div>
        <p className="text-xs sm:text-sm text-[#5C5A54] dark:text-[#9A968C] leading-relaxed">
          Sell data bundles under your own brand, set retail prices, and earn instant commissions on every buyer checkout.
        </p>
      </header>
      <StoreApplyForm
        rejected={storefront?.status === "REJECTED"}
        rejectionNote={storefront?.rejectionNote ?? null}
        previousName={storefront?.name ?? ""}
        previousPhone={storefront?.phone ?? ""}
        previousWhatsappGroupLink={storefront?.whatsappGroupLink ?? ""}
        previousDescription={storefront?.description ?? ""}
      />
    </div>
  );
}
