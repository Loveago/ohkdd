import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { fromPesewas, syncStorefrontProducts } from "@/lib/storefront";
import { getOrderAvailabilityStatus } from "@/lib/orders";
import { NetworkLogo } from "@/components/store/network-logo";
import { NETWORK_BRANDS, NETWORK_ORDER, ghs, networkBySlug, networkHref, storeHref } from "@/components/store/brands";
import { NetworkBuyForm } from "./buy-form";
import { Zap, ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function NetworkPage({
  params,
}: {
  params: Promise<{ slug: string; network: string }>;
}) {
  const { slug, network: networkSlug } = await params;
  const network = networkBySlug(networkSlug);
  if (!network) notFound();

  const [storefront, featureSetting, availability] = await Promise.all([
    prisma.storefront.findUnique({ where: { slug } }),
    prisma.systemSetting.findUnique({ where: { key: "storefront_feature_enabled" } }),
    getOrderAvailabilityStatus(),
  ]);
  if (!storefront || storefront.status !== "ENABLED") notFound();
  if (!availability.available) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-md border border-[#DFDBD2] border-t-2 border-t-[#B8860B] bg-[#FFFFFF] p-8 dark:border-[#2E2D28] dark:border-t-[#D9A626] dark:bg-[#181815]">
          <h2 className="font-display text-xl font-bold text-[#141413] dark:text-[#F2EFE9]">
            {availability.reason === "scheduled_offline" ? "Scheduled Off-Hours (GMT+0)" : "Ordering Temporarily Paused"}
          </h2>
          <p className="mt-2 text-xs text-[#5C5A54] dark:text-[#9A968C]">
            {availability.message}
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href={storeHref(slug)}
              className="inline-flex h-10 items-center rounded-md bg-[#C84B2A] px-5 font-mono text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#A93A1E] dark:bg-[#E2603C] dark:hover:bg-[#C84B2A]"
            >
              Back to Store
            </Link>
            <Link
              href={storeHref(slug, "track")}
              className="inline-flex h-10 items-center rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-5 font-mono text-xs font-semibold uppercase tracking-wider text-[#141413] transition-colors hover:bg-[#EDEAE2] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:hover:bg-[#22221E]"
            >
              Track Order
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
        <div className="rounded-md border border-[#DFDBD2] border-t-2 border-t-[#B8860B] bg-[#FFFFFF] p-8 dark:border-[#2E2D28] dark:border-t-[#D9A626] dark:bg-[#181815]">
          <h2 className="font-display text-2xl font-bold text-[#141413] dark:text-[#F2EFE9]">
            Store Temporarily Paused
          </h2>
          <p className="mt-2 text-xs text-[#5C5A54] dark:text-[#9A968C]">
            {storefront.name} is not accepting new orders at this time.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href={storeHref(slug)}
              className="inline-flex h-10 items-center rounded-md bg-[#C84B2A] px-5 font-mono text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#A93A1E] dark:bg-[#E2603C] dark:hover:bg-[#C84B2A]"
            >
              Back to Store
            </Link>
            <Link
              href={storeHref(slug, "track")}
              className="inline-flex h-10 items-center rounded-md border border-[#DFDBD2] bg-[#F6F4EF] px-5 font-mono text-xs font-semibold uppercase tracking-wider text-[#141413] transition-colors hover:bg-[#EDEAE2] dark:border-[#2E2D28] dark:bg-[#10100E] dark:text-[#F2EFE9] dark:hover:bg-[#22221E]"
            >
              Track Order
            </Link>
          </div>
        </div>
      </div>
    );
  }

  await syncStorefrontProducts(storefront.id);

  const allActiveProducts = await prisma.storefrontProduct.findMany({
    where: { storefrontId: storefront.id, isActive: true, dataPackage: { active: true } },
    include: { dataPackage: true },
  });

  const availableNetworks = NETWORK_ORDER.filter((n) =>
    allActiveProducts.some((p) => p.dataPackage.network === n)
  );

  const products = allActiveProducts.filter((p) => p.dataPackage.network === network);
  if (products.length === 0) notFound();

  products.sort(
    (a, b) => a.dataPackage.gbAmount - b.dataPackage.gbAmount || a.sellingPrice - b.sellingPrice
  );
  const prices = products.map((p) => fromPesewas(p.sellingPrice));
  const brand = NETWORK_BRANDS[network];

  return (
    <div className="mx-auto max-w-5xl px-4 pb-16">
      {/* Breadcrumb & Carrier Quick Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 py-4 text-xs">
        <nav className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
          <Link
            href={storeHref(slug)}
            className="flex items-center gap-1.5 font-semibold transition-colors hover:text-[#C84B2A] dark:hover:text-[#E2603C]"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#C84B2A] dark:text-[#E2603C]" strokeWidth={1.75} />
            <span>{storefront.name}</span>
          </Link>
          <span>/</span>
          <span className="font-bold text-[#141413] dark:text-[#F2EFE9]">{brand.label}</span>
        </nav>

        {availableNetworks.length > 1 && (
          <div className="flex items-center gap-1 rounded-md border border-[#DFDBD2] bg-[#FFFFFF] p-1 dark:border-[#2E2D28] dark:bg-[#181815]">
            {availableNetworks.map((net) => {
              const b = NETWORK_BRANDS[net];
              const isCurrent = net === network;
              return (
                <Link
                  key={net}
                  href={networkHref(slug, net)}
                  className={`flex items-center gap-1.5 rounded-sm px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider transition-colors ${
                    isCurrent
                      ? "bg-[#141413] text-[#F2EFE9] dark:bg-[#E2603C] dark:text-white"
                      : "text-[#5C5A54] hover:bg-[#EDEAE2] hover:text-[#141413] dark:text-[#9A968C] dark:hover:bg-[#22221E] dark:hover:text-[#F2EFE9]"
                  }`}
                >
                  <span className={`h-2 w-2 rounded-xs ${b.tile}`} />
                  <span>{b.label}</span>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Architectural Carrier Showcase Header */}
      <div
        className="overflow-hidden rounded-md border border-[#DFDBD2] bg-[#FFFFFF] p-6 dark:border-[#2E2D28] dark:bg-[#181815] sm:p-7"
        style={{ borderTopWidth: 3, borderTopColor: brand.accent }}
      >
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className={`flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-md border border-[#141413]/15 ${brand.tile}`}>
              <NetworkLogo network={network} className="h-full w-full object-contain" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#1F5C45]/30 bg-[#1F5C45]/10 px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-widest text-[#1F5C45] dark:border-[#4BB089]/30 dark:text-[#4BB089]">
                  <span className="h-1.5 w-1.5 rounded-xs bg-[#1F5C45] dark:bg-[#4BB089]" />
                  Switch Active
                </span>
                <span className="font-mono text-[11px] tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
                  {products.length} plans online
                </span>
              </div>
              <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#141413] dark:text-[#F2EFE9] sm:text-3xl">
                {brand.label} Non-Expiry Bundles
              </h1>
              <p className="mt-1 text-xs text-[#5C5A54] dark:text-[#9A968C]">
                Direct SIM crediting across Ghana with automated Mobile Money confirmation.
              </p>
            </div>
          </div>

          <div className="shrink-0 rounded-md border border-dashed border-[#DFDBD2] bg-[#F6F4EF] p-4 dark:border-[#2E2D28] dark:bg-[#10100E] sm:text-right">
            <span className="block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5C5A54] dark:text-[#9A968C]">
              Package Range
            </span>
            <div className="mt-0.5 font-mono text-xl font-bold tabular-nums text-[#141413] dark:text-[#F2EFE9] sm:text-2xl">
              {ghs(Math.min(...prices))}{" "}
              <span className="text-sm font-normal text-[#5C5A54] dark:text-[#9A968C]">–</span>{" "}
              {ghs(Math.max(...prices))}
            </div>
            <span className="mt-0.5 flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-[#C84B2A] dark:text-[#E2603C] sm:justify-end">
              <Zap className="h-3 w-3" strokeWidth={1.75} /> Sub-2s Dispatch
            </span>
          </div>
        </div>
      </div>

      {/* Main Packages & Buy Flow */}
      <div className="mt-6">
        <NetworkBuyForm
          slug={slug}
          network={network}
          storeName={storefront.name}
          products={products.map((p) => ({
            packageId: p.packageId,
            gbAmount: p.dataPackage.gbAmount,
            name: p.dataPackage.name,
            price: fromPesewas(p.sellingPrice),
          }))}
        />
      </div>
    </div>
  );
}
