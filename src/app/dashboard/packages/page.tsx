import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { NetworkPackageGrid, type PackageGroup } from "@/components/packages/network-package-grid";
import { ShieldCheck } from "lucide-react";
import { getEffectivePricingProfileForUser, resolveUserWholesalePrice, getSetting } from "@/lib/orders";

export default async function PackagesPage() {
  const user = await getCurrentUser();

  const profile = user ? await getEffectivePricingProfileForUser(user) : null;
  const profileName = profile?.name ?? "Standard";

  // Available packages grouped by network, with the user's profile price attached
  const packages = await prisma.dataPackage.findMany({
    where: { active: true },
    orderBy: [{ network: "asc" }, { gbAmount: "asc" }],
  });

  const showPricesSetting = await getSetting("show_package_prices_to_users", "true");
  const showPrices = showPricesSetting !== "false";

  const packagePriceList = await Promise.all(
    packages.map(async (p) => ({
      id: p.id,
      name: p.name,
      network: p.network,
      gbAmount: p.gbAmount,
      price: showPrices ? (user ? await resolveUserWholesalePrice(user, p) : p.retailPriceGHS) : null,
    }))
  );

  const defaultOrder = ["MTN", "TELECEL", "AIRTELTIGO", "AIRTELTIGO_BIGTIME"];
  const extraOrder = Array.from(
    new Set(packagePriceList.map((p) => p.network).filter((n) => !defaultOrder.includes(n)))
  );
  const groups: PackageGroup[] = [...defaultOrder, ...extraOrder]
    .map((network) => ({
      network,
      packages: packagePriceList.filter((p) => p.network === network),
    }))
    .filter((g) => g.packages.length > 0);

  return (
    <div className="space-y-5">
      {/* Ruled Header Banner */}
      <div className="rounded-md border border-[#DFDBD2] border-t-2 border-t-[#C84B2A] dark:border-[#2E2D28] dark:border-t-[#E2603C] bg-[#FFFFFF] dark:bg-[#181815] p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-mono text-[10px] font-medium uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C]">
              <span>Wholesale Catalog</span>
              <span className="text-[#DFDBD2] dark:text-[#2E2D28]">/</span>
              <span className="inline-flex items-center gap-1 text-[#1F5C45] dark:text-[#52B788]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#1F5C45] dark:bg-[#52B788]" />
                Multi-Carrier
              </span>
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-semibold text-[#141413] dark:text-[#F2EFE9] tracking-tight">
              Products &amp; Packages
            </h1>
            <p className="text-xs text-[#5C5A54] dark:text-[#9A968C] max-w-2xl leading-relaxed">
              Active wholesale pricing tier and bundle availability across MTN, Telecel, and AirtelTigo networks.
            </p>
          </div>

          <div className="flex items-center gap-2.5 rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#22221E] px-3.5 py-2 text-xs self-start sm:self-auto">
            <ShieldCheck className="h-4 w-4 text-[#C84B2A] dark:text-[#E2603C]" strokeWidth={1.75} />
            <div>
              <p className="font-mono text-[9px] font-medium uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C]">
                Tier Profile
              </p>
              <p className="font-display font-semibold text-[#141413] dark:text-[#F2EFE9]">{profileName}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Available packages by network */}
      <NetworkPackageGrid groups={groups} />
    </div>
  );
}
