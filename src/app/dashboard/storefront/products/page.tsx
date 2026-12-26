import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { requireActiveStorefront, getMarkupBounds, syncStorefrontProducts, resolveStorefrontWholesalePrices } from "@/lib/storefront";
import { PricingEditor } from "./pricing-editor";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function StorefrontProductsPage() {
  const user = await requireUser();
  const storefront = await requireActiveStorefront(user.id);
  await syncStorefrontProducts(storefront.id);
  const [packages, products] = await Promise.all([
    prisma.dataPackage.findMany({
      where: { active: true },
      orderBy: [{ network: "asc" }, { gbAmount: "asc" }, { sortOrder: "asc" }],
    }),
    prisma.storefrontProduct.findMany({
      where: { storefrontId: storefront.id },
      include: { dataPackage: true },
      orderBy: [{ dataPackage: { network: "asc" } }, { dataPackage: { gbAmount: "asc" } }],
    }),
    getMarkupBounds(),
  ]);

  const costsMap = await resolveStorefrontWholesalePrices(user, packages);

  const packagesWithCost = packages
    .map((p) => ({
      id: p.id,
      network: p.network,
      gbAmount: p.gbAmount,
      name: p.name,
      cost: costsMap.get(p.id) ?? p.retailPriceGHS ?? 0,
    }))
    .sort((a, b) => {
      if (a.network !== b.network) return a.network.localeCompare(b.network);
      return a.gbAmount - b.gbAmount;
    });

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] p-6">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C]">
            <span className="inline-flex items-center gap-1.5 text-[#C84B2A] dark:text-[#E2603C]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C84B2A] dark:bg-[#E2603C]" />
              Retail Pricing Engine
            </span>
            <span className="text-[#DFDBD2] dark:text-[#2E2D28]">/</span>
            <span>Instant Commission Clearing</span>
          </div>
          <h1 className="text-2xl font-display font-semibold text-[#141413] dark:text-[#F2EFE9] tracking-tight">
            Products &amp; Retail Pricing Matrix
          </h1>
          <p className="text-xs text-[#5C5A54] dark:text-[#9A968C] max-w-2xl leading-relaxed">
            Set retail selling prices for each bundle displayed on your storefront. Add any profit margin on top of your wholesale cost — margins release automatically to your settlement wallet on checkout completion.
          </p>
        </div>
      </div>

      <PricingEditor
        packages={packagesWithCost}
        products={products.map((p) => ({
          packageId: p.packageId,
          sellingPrice: p.sellingPrice / 100,
          isActive: p.isActive,
        }))}
        disabled={storefront.status !== "ENABLED"}
      />
    </div>
  );
}
