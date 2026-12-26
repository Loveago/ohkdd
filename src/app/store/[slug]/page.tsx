import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { fromPesewas, syncStorefrontProducts } from "@/lib/storefront";
import { getOrderAvailabilityStatus } from "@/lib/orders";
import { getAfaSettings } from "@/lib/afa";
import { NETWORK_ORDER, storeHref } from "@/components/store/brands";
import { buildWhatsAppLink } from "@/lib/storefront-utils";
import { StorefrontPortal } from "@/components/store/storefront-portal";
import { getNetworkValidity } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function PublicStorePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ payment?: string; reference?: string; afa?: string }>;
}) {
  const { slug } = await params;
  const { payment, reference, afa } = await searchParams;

  const [
    storefront,
    featureSetting,
    availability,
    afaSettings,
    validitySetting,
    customCategoriesSetting,
    activePackageNetworks,
  ] = await Promise.all([
    prisma.storefront.findUnique({ where: { slug } }),
    prisma.systemSetting.findUnique({ where: { key: "storefront_feature_enabled" } }),
    getOrderAvailabilityStatus(),
    getAfaSettings(),
    prisma.systemSetting.findUnique({ where: { key: "network_validity_labels" } }),
    prisma.systemSetting.findUnique({ where: { key: "custom_package_categories" } }),
    prisma.dataPackage.findMany({
      where: { active: true },
      select: { network: true },
      distinct: ["network"],
    }),
  ]);
  if (!storefront || storefront.status !== "ENABLED") notFound();

  let customCategories: string[] = [];
  if (customCategoriesSetting?.value) {
    try {
      const parsed = JSON.parse(customCategoriesSetting.value);
      if (Array.isArray(parsed)) {
        customCategories = parsed.filter((c): c is string => typeof c === "string" && c.trim().length > 0);
      }
    } catch {
      // ignore invalid JSON
    }
  }

  let validityMap: Record<string, string> = {};
  if (validitySetting?.value) {
    try {
      const parsed = JSON.parse(validitySetting.value);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        validityMap = parsed as Record<string, string>;
      }
    } catch {
      // ignore invalid JSON
    }
  }

  const effectiveWhatsApp = storefront.whatsapp || storefront.phone || null;
  if (!availability.available) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-md border border-[#DFDBD2] border-t-2 border-t-[#B8860B] bg-[#FFFFFF] p-8 dark:border-[#2E2D28] dark:border-t-[#D9A626] dark:bg-[#181815] sm:p-10">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-md border border-[#B8860B]/30 bg-[#B8860B]/10 text-[#8A6406] dark:text-[#D9A626]">
            <Clock className="h-6 w-6" strokeWidth={1.75} />
          </div>
          <span className="mt-5 inline-flex items-center gap-2 rounded-sm border border-[#B8860B]/35 bg-[#B8860B]/10 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#7A5900] dark:text-[#D9A626]">
            <span className="h-1.5 w-1.5 rounded-xs bg-[#B8860B] dark:bg-[#D9A626]" />
            {availability.reason === "scheduled_offline" ? "Scheduled Off-Hours (GMT+0)" : "Ordering Temporarily Paused"}
          </span>
          <h1 className="mt-4 font-display text-2xl font-bold tracking-tight text-[#141413] dark:text-[#F2EFE9]">
            {storefront.name} is Currently Offline
          </h1>
          <p className="mt-2.5 text-sm text-[#5C5A54] dark:text-[#9A968C]">
            {availability.message}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={storeHref(slug, "track")}
              className="inline-flex h-10 items-center gap-2 rounded-md bg-[#C84B2A] px-5 font-mono text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#A93A1E] dark:bg-[#E2603C] dark:hover:bg-[#C84B2A]"
            >
              <Clock className="h-3.5 w-3.5" strokeWidth={1.75} />
              Track Existing Order
            </Link>
          </div>
        </div>
      </div>
    );
  }
  if (featureSetting?.value === "false") {
    return (
      <div className="mx-auto mt-20 max-w-md rounded-md border border-[#DFDBD2] border-t-2 border-t-[#C84B2A] bg-[#FFFFFF] p-8 text-center dark:border-[#2E2D28] dark:border-t-[#E2603C] dark:bg-[#181815]">
        <h2 className="font-display text-xl font-bold text-[#141413] dark:text-[#F2EFE9]">
          Storefronts Temporarily Paused
        </h2>
        <p className="mt-2 text-xs text-[#5C5A54] dark:text-[#9A968C]">
          Reseller storefront orders are currently paused by administration for scheduled maintenance. Please check back soon.
        </p>
      </div>
    );
  }

  if (!storefront.isActive) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-md border border-[#DFDBD2] border-t-2 border-t-[#B8860B] bg-[#FFFFFF] p-8 dark:border-[#2E2D28] dark:border-t-[#D9A626] dark:bg-[#181815] sm:p-10">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-md border border-[#B8860B]/30 bg-[#B8860B]/10 text-[#8A6406] dark:text-[#D9A626]">
            <Clock className="h-6 w-6" strokeWidth={1.75} />
          </div>
          <span className="mt-5 inline-flex items-center gap-2 rounded-sm border border-[#B8860B]/35 bg-[#B8860B]/10 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#7A5900] dark:text-[#D9A626]">
            <span className="h-1.5 w-1.5 rounded-xs bg-[#B8860B] dark:bg-[#D9A626]" />
            Store Taking a Break
          </span>
          <h1 className="mt-4 font-display text-2xl font-bold tracking-tight text-[#141413] dark:text-[#F2EFE9] sm:text-3xl">
            {storefront.name} is Temporarily Paused
          </h1>
          <p className="mt-3 text-sm text-[#5C5A54] dark:text-[#9A968C]">
            {storefront.description || "The store owner has temporarily paused new orders. Please check back shortly."}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={storeHref(slug, "track")}
              className="inline-flex h-10 items-center gap-2 rounded-md bg-[#C84B2A] px-5 font-mono text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#A93A1E] dark:bg-[#E2603C] dark:hover:bg-[#C84B2A]"
            >
              <Clock className="h-3.5 w-3.5" strokeWidth={1.75} />
              Track Existing Order
            </Link>
            {effectiveWhatsApp && (
              <a
                href={buildWhatsAppLink(effectiveWhatsApp) || "#"}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-5 font-mono text-xs font-semibold uppercase tracking-wider text-[#141413] transition-colors hover:bg-[#EDEAE2] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:hover:bg-[#22221E]"
              >
                Chat on WhatsApp
              </a>
            )}
          </div>
        </div>
      </div>
    );
  }

  await syncStorefrontProducts(storefront.id);

  const products = await prisma.storefrontProduct.findMany({
    where: { storefrontId: storefront.id, isActive: true, dataPackage: { active: true } },
    include: { dataPackage: true },
  });

  const seenNetworks = new Set<string>(NETWORK_ORDER);
  const extraNetworks = Array.from(
    new Set(products.map((p) => p.dataPackage.network).filter((n) => !seenNetworks.has(n)))
  );
  const orderedNetworks: string[] = [...NETWORK_ORDER, ...extraNetworks];

  const groups = orderedNetworks
    .map((network) => {
      const items = products.filter((p) => p.dataPackage.network === network);
      if (items.length === 0) return null;
      return {
        network,
        count: items.length,
        min: Math.min(...items.map((p) => fromPesewas(p.sellingPrice))),
      };
    })
    .filter((g): g is NonNullable<typeof g> => g !== null);

  return (
    <div>
      {/* Payment Feedback Banner */}
      {payment && (
        <div className="mx-auto max-w-2xl px-4 pt-4">
          <div
            className={`rounded-md border px-4 py-3 font-mono text-xs font-medium ${
              payment === "success"
                ? "border-[#1F5C45]/35 bg-[#1F5C45]/10 text-[#1F5C45] dark:border-[#4BB089]/35 dark:text-[#4BB089]"
                : "border-[#B42318]/35 bg-[#B42318]/10 text-[#B42318] dark:border-[#F06454]/35 dark:text-[#F06454]"
            }`}
          >
            {payment === "success"
              ? `✓ Payment verified. Your bundle is being dispatched to the number you provided.${reference ? ` [REF: ${reference}]` : ""}`
              : "Payment could not be completed. If your Mobile Money was debited, contact support on WhatsApp with your reference."}
          </div>
        </div>
      )}

      {/* AFA Payment Feedback Banner */}
      {afa && (
        <div className="mx-auto max-w-2xl px-4 pt-4">
          <div
            className={`rounded-md border px-4 py-3 font-mono text-xs font-medium ${
              afa === "success"
                ? "border-[#1F5C45]/35 bg-[#1F5C45]/10 text-[#1F5C45] dark:border-[#4BB089]/35 dark:text-[#4BB089]"
                : "border-[#B42318]/35 bg-[#B42318]/10 text-[#B42318] dark:border-[#F06454]/35 dark:text-[#F06454]"
            }`}
          >
            {afa === "success"
              ? `✓ AFA Registration payment verified. Your registration has been submitted for processing.${reference ? ` [REF: ${reference}]` : ""}`
              : "AFA Registration payment could not be completed. Contact support on WhatsApp with your reference."}
          </div>
        </div>
      )}

      <StorefrontPortal
        storefront={{
          id: storefront.id,
          name: storefront.name,
          slug: storefront.slug,
          description: storefront.description,
          phone: storefront.phone,
          whatsapp: effectiveWhatsApp,
          whatsappGroupLink: storefront.whatsappGroupLink,
          logoUrl: storefront.logoUrl,
          reviewsEnabled: storefront.reviewsEnabled ?? true,
          afaEnabled: afaSettings.enabled && storefront.afaEnabled,
          afaPriceGHS:
            storefront.afaPricePesewas && storefront.afaPricePesewas >= afaSettings.feePesewas
              ? fromPesewas(storefront.afaPricePesewas)
              : afaSettings.feeGHS,
        }}
        products={products.map((p) => ({
          packageId: p.packageId,
          gbAmount: p.dataPackage.gbAmount,
          name: p.dataPackage.name,
          price: fromPesewas(p.sellingPrice),
          network: p.dataPackage.network,
          validity: getNetworkValidity(p.dataPackage.network, validityMap),
        }))}
        availableNetworks={Array.from(
          new Set([
            ...groups.map((g) => g.network),
            "MTN OBOLO",
            ...customCategories,
            ...activePackageNetworks.map((p) => p.network),
          ])
        )}
      />
    </div>
  );
}
