import { headers } from "next/headers";
import { requireUser } from "@/lib/auth";
import { requireActiveStorefront, fromPesewas } from "@/lib/storefront";
import { getAfaSettings } from "@/lib/afa";
import { StorefrontSettingsForm } from "./settings-form";
import { StoreStatusToggle } from "@/components/storefront/store-status-toggle";
import { cleanDomain } from "@/lib/storefront-utils";

export default async function StorefrontSettingsPage() {
  const user = await requireUser();
  const [storefront, afaSettings] = await Promise.all([
    requireActiveStorefront(user.id),
    getAfaSettings(),
  ]);
  const hdrs = await headers();
  const reqHost = hdrs.get("x-forwarded-host") || hdrs.get("host");
  const storefrontDomain = cleanDomain(
    process.env.NEXT_PUBLIC_STOREFRONT_DOMAIN ||
      process.env.STOREFRONT_DOMAIN ||
      reqHost ||
      process.env.VERCEL_PROJECT_PRODUCTION_URL ||
      process.env.VERCEL_URL,
    "localhost:3000"
  );

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] p-6">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C]">
            <span className="inline-flex items-center gap-1.5 text-[#C84B2A] dark:text-[#E2603C]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C84B2A] dark:bg-[#E2603C]" />
              Store Identity &amp; Settlement
            </span>
            <span className="text-[#DFDBD2] dark:text-[#2E2D28]">/</span>
            <span>MoMo Direct Routing</span>
          </div>
          <h1 className="text-2xl font-display font-semibold text-[#141413] dark:text-[#F2EFE9] tracking-tight">
            Storefront Settings &amp; Configuration
          </h1>
          <p className="text-xs text-[#5C5A54] dark:text-[#9A968C] max-w-2xl leading-relaxed">
            Configure your public storefront web slug, support channels, announcement banner, and default Mobile Money payout settlement coordinates.
          </p>
        </div>
      </div>

      <StoreStatusToggle
        initialActive={storefront.isActive}
        storeStatus={storefront.status}
        variant="card"
      />

      <StorefrontSettingsForm
        storefrontDomain={storefrontDomain}
        initial={{
          slug: storefront.slug,
          name: storefront.name,
          description: storefront.description ?? "",
          whatsapp: storefront.whatsapp ?? "",
          phone: storefront.phone ?? "",
          whatsappGroupLink: storefront.whatsappGroupLink ?? "",
          location: storefront.location ?? "",
          contactText: storefront.contactText ?? "",
          whatsappLabel: storefront.whatsappLabel ?? "",
          notice: storefront.notice ?? "",
          reviewsEnabled: storefront.reviewsEnabled ?? true,
          logoUrl: storefront.logoUrl ?? "",
          afaEnabled: storefront.afaEnabled ?? false,
          afaPriceGHS: storefront.afaPricePesewas
            ? String(fromPesewas(storefront.afaPricePesewas).toFixed(2))
            : String(afaSettings.feeGHS.toFixed(2)),
          payoutNetwork: storefront.payoutNetwork ?? "MTN",
          payoutNumber: storefront.payoutNumber ?? "",
          payoutAccountName: storefront.payoutAccountName ?? "",
        }}
        afaBaseFeeGHS={afaSettings.feeGHS}
        globalAfaEnabled={afaSettings.enabled}
      />
    </div>
  );
}
