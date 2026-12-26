import Link from "next/link";
import { headers } from "next/headers";
import {
  Wallet,
  Package,
  Settings,
  ExternalLink,
  Store,
  Clock,
  TrendingUp,
  Hourglass,
  PauseCircle,
  Eye,
  ArrowUpRight,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { requireActiveStorefront, ensureWallet, fromPesewas } from "@/lib/storefront";
import { CopyShareButtons } from "@/components/storefront/copy-share-buttons";
import { StoreStatusToggle } from "@/components/storefront/store-status-toggle";
import { RecentOrdersView } from "@/components/storefront/recent-orders-view";
import { cleanDomain, buildStorefrontUrl } from "@/lib/storefront-utils";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function StorefrontOverviewPage({
  searchParams,
}: {
  searchParams?: Promise<{ orderPage?: string }>;
}) {
  const resolvedParams = searchParams ? await searchParams : {};
  const orderPage = Math.max(1, parseInt(resolvedParams.orderPage || "1", 10));
  const orderPageSize = 10;

  const user = await requireUser();
  const storefront = await requireActiveStorefront(user.id);
  const wallet = await ensureWallet(user.id);

  const [productCount, activeCount, recentOrders, totalStoreOrders, pendingWithdrawal, completedCount] =
    await Promise.all([
      prisma.storefrontProduct.count({ where: { storefrontId: storefront.id } }),
      prisma.storefrontProduct.count({ where: { storefrontId: storefront.id, isActive: true } }),
      prisma.storefrontOrder.findMany({
        where: { storefrontId: storefront.id },
        orderBy: { createdAt: "desc" },
        skip: (orderPage - 1) * orderPageSize,
        take: orderPageSize,
        include: { product: { include: { dataPackage: true } } },
      }),
      prisma.storefrontOrder.count({ where: { storefrontId: storefront.id } }),
      prisma.storefrontWithdrawal.findFirst({ where: { userId: user.id, status: "PENDING" } }),
      prisma.storefrontOrder.count({
        where: { storefrontId: storefront.id, status: "COMPLETED" },
      }),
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
  const storeUrl = buildStorefrontUrl(storefront.slug, storefrontDomain);

  const isLive = storefront.status === "ENABLED" && storefront.isActive;
  const isUserPaused = storefront.status === "ENABLED" && !storefront.isActive;

  return (
    <div className="space-y-6">
      {/* Merchant Studio Command Header */}
      <div className="rounded-lg border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md border border-[#C84B2A]/30 dark:border-[#E2603C]/35 bg-[#C84B2A]/10 dark:bg-[#E2603C]/12 text-[#C84B2A] dark:text-[#E2603C]">
              <Store className="h-5 w-5" strokeWidth={1.75} />
            </div>

            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C]">
                  okdata<span className="text-[#C84B2A] dark:text-[#E2603C]">.</span> Merchant Console
                </span>
                <span className="text-[#DFDBD2] dark:text-[#2E2D28]">/</span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[10px] font-mono font-medium uppercase tracking-wider border ${
                    isLive
                      ? "bg-[#1F5C45]/10 dark:bg-[#4FA685]/15 text-[#1F5C45] dark:text-[#4FA685] border-[#1F5C45]/30 dark:border-[#4FA685]/35"
                      : isUserPaused
                      ? "bg-[#B8860B]/10 dark:bg-[#D4A22A]/12 text-[#8F6706] dark:text-[#D4A22A] border-[#B8860B]/35 dark:border-[#D4A22A]/40"
                      : "bg-red-700/10 dark:bg-red-500/15 text-red-700 dark:text-red-400 border-red-700/30 dark:border-red-400/35"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isLive
                        ? "bg-[#1F5C45] dark:bg-[#4FA685] animate-pulse"
                        : isUserPaused
                        ? "bg-[#B8860B] dark:bg-[#D4A22A]"
                        : "bg-red-700 dark:bg-red-400"
                    }`}
                  />
                  {isLive ? "Live & Accepting Orders" : isUserPaused ? "Store Paused" : storefront.status}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-display font-semibold text-[#141413] dark:text-[#F2EFE9] tracking-tight">
                {storefront.name}
              </h1>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={storeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-mono text-xs text-[#5C5A54] dark:text-[#9A968C] hover:text-[#C84B2A] dark:hover:text-[#E2603C] transition-colors"
                >
                  <span>{storeUrl.replace(/^https?:\/\//, "")}</span>
                  <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
                </a>
                <CopyShareButtons url={storeUrl} storeName={storefront.name} />
              </div>
            </div>
          </div>

          {/* Quick Action Button Group */}
          <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-center">
            <StoreStatusToggle
              initialActive={storefront.isActive}
              storeStatus={storefront.status}
              variant="compact"
            />
            <Link
              href="/dashboard/storefront/products"
              className="inline-flex h-9 items-center rounded-md bg-[#C84B2A] dark:bg-[#E2603C] px-4 text-[11px] font-mono uppercase tracking-wider font-medium text-[#FFFFFF] hover:bg-[#B23F22] dark:hover:bg-[#D15230] transition-colors"
            >
              Configure Prices
            </Link>
            <a
              href={storeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#EDEAE2] dark:bg-[#22221E] px-3.5 text-[11px] font-mono uppercase tracking-wider font-medium text-[#141413] dark:text-[#F2EFE9] hover:border-[#C84B2A]/50 dark:hover:border-[#E2603C]/50 transition-colors"
            >
              <Eye className="h-3.5 w-3.5 text-[#C84B2A] dark:text-[#E2603C]" strokeWidth={1.75} />
              <span>Preview Store</span>
            </a>
          </div>
        </div>
      </div>

      {isUserPaused && (
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 rounded-lg border border-[#B8860B]/35 dark:border-[#D4A22A]/40 bg-[#B8860B]/10 dark:bg-[#D4A22A]/12 p-4 text-xs text-[#8F6706] dark:text-[#D4A22A]">
          <PauseCircle className="h-4 w-4 shrink-0" strokeWidth={1.75} />
          <p>
            <strong className="font-semibold">Your storefront is currently paused.</strong> Buyers visiting your link will see a maintenance notice until you resume.
          </p>
        </div>
      )}

      {/* Telemetry Ledger Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-[#DFDBD2] dark:bg-[#2E2D28] border border-[#DFDBD2] dark:border-[#2E2D28] rounded-lg overflow-hidden">
        {/* Available Commission */}
        <div className="bg-[#FFFFFF] dark:bg-[#181815] p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
              Withdrawable Balance
            </span>
            <Wallet className="h-4 w-4 text-[#C84B2A] dark:text-[#E2603C]" strokeWidth={1.75} />
          </div>
          <div className="mt-3">
            <p className="font-mono text-2xl font-semibold text-[#C84B2A] dark:text-[#E2603C] tabular-nums tracking-tight">
              GHS {fromPesewas(wallet.balance).toFixed(2)}
            </p>
            <div className="mt-2 flex items-center justify-between border-t border-dashed border-[#DFDBD2] dark:border-[#2E2D28] pt-2">
              <span className="text-[11px] text-[#5C5A54] dark:text-[#9A968C]">Ready to disburse</span>
              <Link
                href="/dashboard/storefront/wallet"
                className="text-[11px] font-mono font-medium uppercase tracking-wider text-[#C84B2A] dark:text-[#E2603C] hover:underline"
              >
                Cash Out →
              </Link>
            </div>
          </div>
        </div>

        {/* Pending Clearance */}
        <div className="bg-[#FFFFFF] dark:bg-[#181815] p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
              Pending Clearance
            </span>
            <Hourglass className="h-4 w-4 text-[#B8860B] dark:text-[#D4A22A]" strokeWidth={1.75} />
          </div>
          <div className="mt-3">
            <p className="font-mono text-2xl font-semibold text-[#141413] dark:text-[#F2EFE9] tabular-nums tracking-tight">
              GHS {fromPesewas(wallet.pendingBalance).toFixed(2)}
            </p>
            <p className="mt-2 border-t border-dashed border-[#DFDBD2] dark:border-[#2E2D28] pt-2 text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
              Awaiting order completion
            </p>
          </div>
        </div>

        {/* Active Products */}
        <div className="bg-[#FFFFFF] dark:bg-[#181815] p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
              Active Packages
            </span>
            <Package className="h-4 w-4 text-[#5C5A54] dark:text-[#9A968C]" strokeWidth={1.75} />
          </div>
          <div className="mt-3">
            <p className="font-mono text-2xl font-semibold text-[#141413] dark:text-[#F2EFE9] tabular-nums tracking-tight">
              {activeCount}{" "}
              <span className="text-sm font-normal text-[#5C5A54] dark:text-[#9A968C]">/ {productCount}</span>
            </p>
            <p className="mt-2 border-t border-dashed border-[#DFDBD2] dark:border-[#2E2D28] pt-2 text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
              Listed on customer storefront
            </p>
          </div>
        </div>

        {/* Total Completed Sales */}
        <div className="bg-[#FFFFFF] dark:bg-[#181815] p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
              Completed Sales
            </span>
            <TrendingUp className="h-4 w-4 text-[#1F5C45] dark:text-[#4FA685]" strokeWidth={1.75} />
          </div>
          <div className="mt-3">
            <p className="font-mono text-2xl font-semibold text-[#1F5C45] dark:text-[#4FA685] tabular-nums tracking-tight">
              {completedCount}
            </p>
            <p className="mt-2 border-t border-dashed border-[#DFDBD2] dark:border-[#2E2D28] pt-2 text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
              Automated USSD deliveries
            </p>
          </div>
        </div>
      </div>

      {pendingWithdrawal && (
        <div className="flex items-center gap-3 rounded-lg border border-[#B8860B]/35 dark:border-[#D4A22A]/40 bg-[#B8860B]/10 dark:bg-[#D4A22A]/12 p-4 text-xs text-[#8F6706] dark:text-[#D4A22A]">
          <Clock className="h-4 w-4 shrink-0" strokeWidth={1.75} />
          <p>
            A pending withdrawal of{" "}
            <strong className="font-mono tabular-nums font-semibold">
              GHS {fromPesewas(pendingWithdrawal.amount).toFixed(2)}
            </strong>{" "}
            is currently queued for Mobile Money payout.
          </p>
        </div>
      )}

      {/* Operations Quick Navigation */}
      <section className="space-y-3">
        <div className="flex items-center gap-3">
          <h2 className="text-[11px] font-mono font-semibold uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C] whitespace-nowrap">
            01 / Operations Decks
          </h2>
          <div className="h-px flex-1 bg-[#DFDBD2] dark:bg-[#2E2D28]" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            {
              href: "/dashboard/storefront/products",
              label: "Retail Pricing Matrix",
              desc: "Set profit margins & markups",
              icon: Package,
            },
            {
              href: "/dashboard/storefront/wallet",
              label: "Cash Out Wallet",
              desc: "Withdraw profits to MoMo",
              icon: Wallet,
            },
            {
              href: "/dashboard/storefront/settings",
              label: "Storefront Settings",
              desc: "Brand logo, slug & WhatsApp",
              icon: Settings,
            },
            {
              href: storeUrl,
              label: "Live Buyer Storefront",
              desc: "Direct link for customer orders",
              icon: ExternalLink,
              external: true,
            },
          ].map((a) => (
            <Link
              key={a.label}
              href={a.href}
              {...(a.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="group rounded-lg border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] p-4 transition-colors hover:border-[#C84B2A] dark:hover:border-[#E2603C] flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-9 w-9 items-center justify-center rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#EDEAE2] dark:bg-[#22221E] text-[#141413] dark:text-[#F2EFE9] group-hover:border-[#C84B2A]/40 dark:group-hover:border-[#E2603C]/40 group-hover:text-[#C84B2A] dark:group-hover:text-[#E2603C] transition-colors">
                  <a.icon className="h-4 w-4" strokeWidth={1.75} />
                </div>
                <ArrowUpRight
                  className="h-4 w-4 text-[#5C5A54] dark:text-[#9A968C] group-hover:text-[#C84B2A] dark:group-hover:text-[#E2603C] transition-colors"
                  strokeWidth={1.75}
                />
              </div>
              <div className="mt-4">
                <p className="text-sm font-display font-semibold text-[#141413] dark:text-[#F2EFE9] group-hover:text-[#C84B2A] dark:group-hover:text-[#E2603C] transition-colors">
                  {a.label}
                </p>
                <p className="mt-0.5 text-xs text-[#5C5A54] dark:text-[#9A968C]">{a.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Storefront Orders Ledger */}
      <section className="space-y-3">
        <div className="flex items-center gap-3">
          <h2 className="text-[11px] font-mono font-semibold uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C] whitespace-nowrap tabular-nums">
            02 / Recent Customer Sales ({totalStoreOrders})
          </h2>
          <div className="h-px flex-1 bg-[#DFDBD2] dark:bg-[#2E2D28]" />
        </div>
        <RecentOrdersView
          orders={recentOrders.map((o) => ({
            id: o.id,
            seq: o.seq,
            paymentReference: o.paymentReference,
            customerPhone: o.customerPhone,
            customerEmail: o.customerEmail,
            sellingPrice: o.sellingPrice,
            commission: o.commission,
            status: o.status,
            createdAt: o.createdAt.toISOString(),
            product: {
              dataPackage: {
                network: o.product.dataPackage.network,
                gbAmount: o.product.dataPackage.gbAmount,
              },
            },
          }))}
          totalOrders={totalStoreOrders}
          page={orderPage}
          pageSize={orderPageSize}
          storeUrl={storeUrl}
        />
      </section>
    </div>
  );
}
