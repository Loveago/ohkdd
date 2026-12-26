import * as React from "react";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatGHS } from "@/lib/types";
import {
  Zap,
  ShoppingCart,
  ShieldCheck,
  BarChart3,
  Plus,
  ChevronRight,
  Headphones,
  Wallet,
  CheckCircle2,
  ArrowUpRight,
  Clock,
  RotateCcw,
  XCircle,
  Ban,
  Hourglass,
  TrendingUp,
} from "lucide-react";
import { DashboardSalesChart } from "@/components/dashboard/dashboard-sales-chart";

export const dynamic = "force-dynamic";

function getStatusStampClass(status: string) {
  switch (status) {
    case "SUCCESS":
    case "COMPLETED":
      return "bg-[#1F5C45]/10 text-[#1F5C45] dark:bg-[#1F5C45]/25 dark:text-[#52B788] border-[#1F5C45]/25 dark:border-[#52B788]/30";
    case "PENDING":
    case "PROCESSING":
      return "bg-[#B8860B]/10 text-[#8F6700] dark:bg-[#B8860B]/20 dark:text-[#E5B842] border-[#B8860B]/25 dark:border-[#E5B842]/30";
    case "FAILED":
    case "CANCELLED":
    case "REFUNDED":
      return "bg-[#B3261E]/10 text-[#B3261E] dark:bg-[#E05A4F]/15 dark:text-[#E05A4F] border-[#B3261E]/25 dark:border-[#E05A4F]/30";
    default:
      return "bg-[#EDEAE2] text-[#5C5A54] dark:bg-[#22221E] dark:text-[#9A968C] border-[#DFDBD2] dark:border-[#2E2D28]";
  }
}

function getNetworkTagClass(network: string) {
  switch (network) {
    case "MTN":
      return "bg-[#B8860B]/10 text-[#8F6700] dark:bg-[#B8860B]/20 dark:text-[#E5B842] border-[#B8860B]/30";
    case "TELECEL":
      return "bg-[#B3261E]/10 text-[#B3261E] dark:bg-[#E05A4F]/15 dark:text-[#E05A4F] border-[#B3261E]/25";
    case "AIRTELTIGO":
    case "AIRTELTIGO_BIGTIME":
      return "bg-[#1F4E79]/10 text-[#1F4E79] dark:bg-[#5B9BD5]/15 dark:text-[#7EB5E4] border-[#1F4E79]/25 dark:border-[#5B9BD5]/30";
    default:
      return "bg-[#EDEAE2] text-[#5C5A54] dark:bg-[#22221E] dark:text-[#9A968C] border-[#DFDBD2] dark:border-[#2E2D28]";
  }
}

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const orderScope =
    user.role === "ADMIN" || user.role === "MANAGER" ? {} : { userId: user.id };

  const [
    statusGroups,
    userBalance,
    recentOrders,
    popularPackages,
  ] = await Promise.all([
    prisma.order.groupBy({
      by: ["status"],
      where: orderScope,
      _count: { _all: true },
      _sum: { amount: true },
    }),
    user.balance,
    prisma.order.findMany({
      where: orderScope,
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
    prisma.dataPackage.findMany({
      where: { active: true, network: "MTN" },
      orderBy: { gbAmount: "asc" },
      take: 4,
    }),
  ]);

  const counts: Record<string, number> = {};
  const sums: Record<string, number> = {};
  let totalOrders = 0;
  for (const g of statusGroups) {
    const c = g._count._all;
    counts[g.status] = c;
    sums[g.status] = Number(g._sum.amount || 0);
    totalOrders += c;
  }

  const totalSales = (sums["SUCCESS"] ?? 0) + (sums["COMPLETED"] ?? 0);
  const completedOrders = (counts["SUCCESS"] ?? 0) + (counts["COMPLETED"] ?? 0);
  const processingOrders = counts["PROCESSING"] ?? 0;
  const failedOrders = counts["FAILED"] ?? 0;
  const refundedOrders = counts["REFUNDED"] ?? 0;
  const pendingOrders = counts["PENDING"] ?? 0;
  const cancelledOrders = counts["CANCELLED"] ?? 0;

  return (
    <div className="space-y-5">
      {/* ── MONO COMMAND HEADER + QUICK-ACTION BAR ──────────────────────── */}
      <div className="rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] p-4 sm:p-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C]">
              <span className="font-semibold text-[#141413] dark:text-[#F2EFE9]">
                okdata<span className="text-[#C84B2A] dark:text-[#E2603C]">.</span>
              </span>
              <span className="text-[#DFDBD2] dark:text-[#2E2D28]">/</span>
              <span>Dispatch Desk</span>
              <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#1F5C45]/25 dark:border-[#52B788]/30 bg-[#1F5C45]/10 dark:bg-[#1F5C45]/25 px-1.5 py-0.5 text-[9px] font-semibold text-[#1F5C45] dark:text-[#52B788]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#1F5C45] dark:bg-[#52B788]" />
                LIVE
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-[26px] font-semibold tracking-tight text-[#141413] dark:text-[#F2EFE9] leading-tight">
              Welcome back, {user.name || "Partner"}
            </h1>
            <p className="text-xs text-[#5C5A54] dark:text-[#9A968C]">
              Monitor bundle dispatches, wallet liquidity, and carrier throughput on okdata Ghana Data Dispatch.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link
              href="/dashboard/buy-now"
              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#C84B2A] hover:bg-[#A93A1E] dark:bg-[#E2603C] dark:hover:bg-[#C84B2A] px-3.5 text-xs font-semibold text-white transition-colors"
            >
              <Zap className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>Buy Data</span>
            </Link>
            <Link
              href="/dashboard/send"
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#22221E] hover:bg-[#EDEAE2] dark:hover:bg-[#2E2D28] px-3.5 text-xs font-semibold text-[#141413] dark:text-[#F2EFE9] transition-colors"
            >
              <ShoppingCart className="h-3.5 w-3.5 text-[#5C5A54] dark:text-[#9A968C]" strokeWidth={1.75} />
              <span>Bulk Dispatch</span>
            </Link>
            <Link
              href="/dashboard/billing"
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#141413] dark:border-[#F2EFE9] bg-[#141413] dark:bg-[#F2EFE9] hover:opacity-90 px-3.5 text-xs font-semibold text-[#F6F4EF] dark:text-[#10100E] transition-opacity"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>Fund Wallet</span>
            </Link>
          </div>
        </div>
      </div>

      {/* ── KPI LEDGER STRIP (SHARP border-t-2 CARDS) ──────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] border-t-2 border-t-[#C84B2A] dark:border-t-[#E2603C] bg-[#FFFFFF] dark:bg-[#181815] p-3.5 space-y-1.5">
          <div className="flex items-center justify-between text-[#5C5A54] dark:text-[#9A968C]">
            <span className="font-mono text-[10px] font-medium uppercase tracking-wider">Total Sales</span>
            <TrendingUp className="h-3.5 w-3.5 text-[#C84B2A] dark:text-[#E2603C]" strokeWidth={1.75} />
          </div>
          <div className="font-mono text-xl font-semibold tabular-nums text-[#141413] dark:text-[#F2EFE9] truncate">
            {formatGHS(totalSales)}
          </div>
        </div>

        <div className="rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] border-t-2 border-t-[#141413] dark:border-t-[#F2EFE9] bg-[#FFFFFF] dark:bg-[#181815] p-3.5 space-y-1.5">
          <div className="flex items-center justify-between text-[#5C5A54] dark:text-[#9A968C]">
            <span className="font-mono text-[10px] font-medium uppercase tracking-wider">Total Orders</span>
            <ShoppingCart className="h-3.5 w-3.5 text-[#141413] dark:text-[#F2EFE9]" strokeWidth={1.75} />
          </div>
          <div className="font-mono text-xl font-semibold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
            {totalOrders.toLocaleString()}
          </div>
        </div>

        <div className="rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] border-t-2 border-t-[#1F5C45] dark:border-t-[#52B788] bg-[#FFFFFF] dark:bg-[#181815] p-3.5 space-y-1.5">
          <div className="flex items-center justify-between text-[#5C5A54] dark:text-[#9A968C]">
            <span className="font-mono text-[10px] font-medium uppercase tracking-wider">Delivered</span>
            <CheckCircle2 className="h-3.5 w-3.5 text-[#1F5C45] dark:text-[#52B788]" strokeWidth={1.75} />
          </div>
          <div className="font-mono text-xl font-semibold tabular-nums text-[#1F5C45] dark:text-[#52B788]">
            {completedOrders.toLocaleString()}
          </div>
        </div>

        <div className="rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] border-t-2 border-t-[#B8860B] dark:border-t-[#E5B842] bg-[#FFFFFF] dark:bg-[#181815] p-3.5 space-y-1.5">
          <div className="flex items-center justify-between text-[#5C5A54] dark:text-[#9A968C]">
            <span className="font-mono text-[10px] font-medium uppercase tracking-wider">Processing</span>
            <Clock className="h-3.5 w-3.5 text-[#B8860B] dark:text-[#E5B842]" strokeWidth={1.75} />
          </div>
          <div className="font-mono text-xl font-semibold tabular-nums text-[#8F6700] dark:text-[#E5B842]">
            {processingOrders.toLocaleString()}
          </div>
        </div>

        <div className="rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] border-t-2 border-t-[#B3261E] dark:border-t-[#E05A4F] bg-[#FFFFFF] dark:bg-[#181815] p-3.5 space-y-1.5">
          <div className="flex items-center justify-between text-[#5C5A54] dark:text-[#9A968C]">
            <span className="font-mono text-[10px] font-medium uppercase tracking-wider">Failed</span>
            <XCircle className="h-3.5 w-3.5 text-[#B3261E] dark:text-[#E05A4F]" strokeWidth={1.75} />
          </div>
          <div className="font-mono text-xl font-semibold tabular-nums text-[#B3261E] dark:text-[#E05A4F]">
            {failedOrders.toLocaleString()}
          </div>
        </div>

        <div className="rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] border-t-2 border-t-[#B3261E]/70 dark:border-t-[#E05A4F]/70 bg-[#FFFFFF] dark:bg-[#181815] p-3.5 space-y-1.5">
          <div className="flex items-center justify-between text-[#5C5A54] dark:text-[#9A968C]">
            <span className="font-mono text-[10px] font-medium uppercase tracking-wider">Refunded</span>
            <RotateCcw className="h-3.5 w-3.5 text-[#B3261E] dark:text-[#E05A4F]" strokeWidth={1.75} />
          </div>
          <div className="font-mono text-xl font-semibold tabular-nums text-[#B3261E] dark:text-[#E05A4F]">
            {refundedOrders.toLocaleString()}
          </div>
        </div>

        <div className="rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] border-t-2 border-t-[#B8860B]/70 dark:border-t-[#E5B842]/70 bg-[#FFFFFF] dark:bg-[#181815] p-3.5 space-y-1.5">
          <div className="flex items-center justify-between text-[#5C5A54] dark:text-[#9A968C]">
            <span className="font-mono text-[10px] font-medium uppercase tracking-wider">Pending</span>
            <Hourglass className="h-3.5 w-3.5 text-[#B8860B] dark:text-[#E5B842]" strokeWidth={1.75} />
          </div>
          <div className="font-mono text-xl font-semibold tabular-nums text-[#8F6700] dark:text-[#E5B842]">
            {pendingOrders.toLocaleString()}
          </div>
        </div>

        <div className="rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] border-t-2 border-t-[#9A968C] dark:border-t-[#5C5A54] bg-[#FFFFFF] dark:bg-[#181815] p-3.5 space-y-1.5">
          <div className="flex items-center justify-between text-[#5C5A54] dark:text-[#9A968C]">
            <span className="font-mono text-[10px] font-medium uppercase tracking-wider">Cancelled</span>
            <Ban className="h-3.5 w-3.5 text-[#5C5A54] dark:text-[#9A968C]" strokeWidth={1.75} />
          </div>
          <div className="font-mono text-xl font-semibold tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
            {cancelledOrders.toLocaleString()}
          </div>
        </div>
      </div>

      {/* ── BENTO 12-COL DISPATCH GRID ──────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* LEFT COLUMN (8 COLS): POPULAR BUNDLES + MANIFEST TABLE + CHART */}
        <div className="lg:col-span-8 space-y-4">
          {/* Popular MTN Bundles Strip */}
          <div className="rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] p-5 space-y-3.5">
            <div className="flex items-center justify-between border-b border-[#DFDBD2] dark:border-[#2E2D28] pb-3">
              <div>
                <h3 className="font-display text-sm font-semibold text-[#141413] dark:text-[#F2EFE9]">
                  Popular MTN Bundles
                </h3>
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C] mt-0.5">
                  Fastest-moving non-expiry packages
                </p>
              </div>
              <Link
                href="/dashboard/packages"
                className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#C84B2A] dark:text-[#E2603C] hover:underline flex items-center gap-1"
              >
                <span>Catalog</span>
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {popularPackages.length > 0 ? (
                popularPackages.map((pkg) => (
                  <Link
                    key={pkg.id}
                    href={`/dashboard/buy-now?packageId=${pkg.id}&network=${pkg.network}`}
                    className="group rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#22221E] p-3 flex items-center justify-between hover:border-[#C84B2A] dark:hover:border-[#E2603C] transition-colors"
                  >
                    <div>
                      <div className="inline-flex items-center rounded-sm border border-[#B8860B]/30 bg-[#B8860B]/10 text-[#8F6700] dark:text-[#E5B842] px-1.5 py-0.5 text-[10px] font-mono font-semibold tabular-nums">
                        {pkg.gbAmount}GB
                      </div>
                      <div className="text-xs font-mono font-semibold tabular-nums text-[#141413] dark:text-[#F2EFE9] mt-2">
                        {formatGHS(pkg.retailPriceGHS ?? 10)}
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-[#5C5A54] dark:text-[#9A968C] group-hover:text-[#C84B2A] dark:group-hover:text-[#E2603C] transition-colors" strokeWidth={1.75} />
                  </Link>
                ))
              ) : (
                <>
                  {[
                    { gb: 1, price: "GHS 10.00" },
                    { gb: 2, price: "GHS 20.00" },
                    { gb: 5, price: "GHS 50.00" },
                    { gb: 10, price: "GHS 80.00" },
                  ].map((item) => (
                    <Link
                      key={item.gb}
                      href="/dashboard/buy-now?network=MTN"
                      className="group rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#22221E] p-3 flex items-center justify-between hover:border-[#C84B2A] dark:hover:border-[#E2603C] transition-colors"
                    >
                      <div>
                        <div className="inline-flex items-center rounded-sm border border-[#B8860B]/30 bg-[#B8860B]/10 text-[#8F6700] dark:text-[#E5B842] px-1.5 py-0.5 text-[10px] font-mono font-semibold tabular-nums">
                          {item.gb}GB
                        </div>
                        <div className="text-xs font-mono font-semibold tabular-nums text-[#141413] dark:text-[#F2EFE9] mt-2">
                          {item.price}
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 text-[#5C5A54] dark:text-[#9A968C] group-hover:text-[#C84B2A] dark:group-hover:text-[#E2603C]" strokeWidth={1.75} />
                    </Link>
                  ))}
                </>
              )}
            </div>
          </div>

          {/* Dispatch Manifest Table */}
          <div className="rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#DFDBD2] dark:border-[#2E2D28]">
              <div>
                <h2 className="font-display text-sm font-semibold text-[#141413] dark:text-[#F2EFE9]">
                  Recent Dispatch Manifest
                </h2>
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C] mt-0.5">
                  Latest orders &amp; settlement status
                </p>
              </div>
              <Link
                href="/dashboard/orders"
                className="inline-flex items-center gap-1 font-mono text-[11px] font-medium uppercase tracking-wider text-[#C84B2A] dark:text-[#E2603C] hover:underline"
              >
                <span>View all</span>
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
              </Link>
            </div>

            {recentOrders.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#DFDBD2] dark:border-[#2E2D28] bg-[#EDEAE2]/60 dark:bg-[#22221E] font-mono text-[10px] font-medium uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                      <th className="py-2.5 px-4">Ref</th>
                      <th className="py-2.5 px-3">Recipient</th>
                      <th className="py-2.5 px-3">Carrier</th>
                      <th className="py-2.5 px-3">Volume</th>
                      <th className="py-2.5 px-3 text-right">Amount</th>
                      <th className="py-2.5 px-4 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DFDBD2] dark:divide-[#2E2D28] text-xs">
                    {recentOrders.map((order) => (
                      <tr
                        key={order.id}
                        className="hover:bg-[#F6F4EF] dark:hover:bg-[#22221E]/60 transition-colors"
                      >
                        <td className="py-2.5 px-4 font-mono tabular-nums text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
                          #{order.id}
                        </td>
                        <td className="py-2.5 px-3 font-mono tabular-nums font-medium text-[#141413] dark:text-[#F2EFE9]">
                          {order.phoneNumber}
                        </td>
                        <td className="py-2.5 px-3">
                          <span
                            className={`inline-flex items-center rounded-sm border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${getNetworkTagClass(order.network)}`}
                          >
                            {order.network}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-mono tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                          {order.gbAmount}GB
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums font-medium text-[#141413] dark:text-[#F2EFE9]">
                          {formatGHS(order.amount)}
                        </td>
                        <td className="py-2.5 px-4 text-right">
                          <span
                            className={`inline-flex items-center rounded-sm border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${getStatusStampClass(order.status)}`}
                          >
                            {order.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="px-5 py-8 text-center text-xs text-[#5C5A54] dark:text-[#9A968C]">
                No orders dispatched yet.{" "}
                <Link
                  href="/dashboard/buy-now"
                  className="font-semibold text-[#C84B2A] dark:text-[#E2603C] hover:underline"
                >
                  Place your first order
                </Link>
              </div>
            )}
          </div>

          {/* Dispatch Volume Chart Panel (moved below GB & manifest) */}
          <div className="rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] p-5">
            <DashboardSalesChart />
          </div>
        </div>

        {/* RIGHT COLUMN (4 COLS): WALLET LEDGER + QUICK OPS + CARRIER + SUPPORT */}
        <div className="lg:col-span-4 space-y-4">
          {/* Wallet Liquidity Ledger Card */}
          <div className="rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] border-t-2 border-t-[#141413] dark:border-t-[#F2EFE9] bg-[#FFFFFF] dark:bg-[#181815] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider font-medium text-[#5C5A54] dark:text-[#9A968C]">
                <Wallet className="h-3.5 w-3.5 text-[#C84B2A] dark:text-[#E2603C]" strokeWidth={1.75} />
                <span>Available Balance</span>
              </div>
              <Link
                href="/dashboard/billing"
                className="inline-flex h-8 items-center gap-1 rounded-md bg-[#C84B2A] hover:bg-[#A93A1E] dark:bg-[#E2603C] dark:hover:bg-[#C84B2A] px-2.5 text-[11px] font-semibold text-white transition-colors"
              >
                <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Top Up</span>
              </Link>
            </div>

            <div className="font-mono text-3xl font-semibold tabular-nums tracking-tight text-[#141413] dark:text-[#F2EFE9]">
              {formatGHS(userBalance)}
            </div>

            <div className="grid grid-cols-2 gap-2 pt-3 border-t border-dashed border-[#DFDBD2] dark:border-[#2E2D28]">
              <Link
                href="/dashboard/billing"
                className="flex items-center justify-center gap-1.5 rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#22221E] py-2 text-xs font-medium text-[#141413] dark:text-[#F2EFE9] hover:border-[#C84B2A] dark:hover:border-[#E2603C] transition-colors"
              >
                <span>Deposit MoMo</span>
              </Link>
              <Link
                href="/dashboard/transactions"
                className="flex items-center justify-center gap-1.5 rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#22221E] py-2 text-xs font-medium text-[#141413] dark:text-[#F2EFE9] hover:border-[#C84B2A] dark:hover:border-[#E2603C] transition-colors"
              >
                <Clock className="h-3.5 w-3.5 text-[#5C5A54] dark:text-[#9A968C]" strokeWidth={1.75} />
                <span>Ledger</span>
              </Link>
            </div>
          </div>

          {/* Quick Operations Panel */}
          <div className="rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] overflow-hidden">
            <div className="px-4 py-3 border-b border-[#DFDBD2] dark:border-[#2E2D28] bg-[#EDEAE2]/60 dark:bg-[#22221E]">
              <h3 className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#5C5A54] dark:text-[#9A968C]">
                Quick Operations
              </h3>
            </div>

            <div className="divide-y divide-[#DFDBD2] dark:divide-[#2E2D28]">
              <Link
                href="/dashboard/buy-now"
                className="group flex items-center justify-between px-4 py-3 hover:bg-[#F6F4EF] dark:hover:bg-[#22221E]/60 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-md border border-[#C84B2A]/25 bg-[#C84B2A]/10 text-[#C84B2A] dark:text-[#E2603C]">
                    <Zap className="h-4 w-4" strokeWidth={1.75} />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-[#141413] dark:text-[#F2EFE9]">
                      Buy Bundle
                    </div>
                    <div className="text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
                      Single recipient dispatch
                    </div>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-[#5C5A54] dark:text-[#9A968C] group-hover:text-[#C84B2A] dark:group-hover:text-[#E2603C]" strokeWidth={1.75} />
              </Link>

              <Link
                href="/dashboard/send"
                className="group flex items-center justify-between px-4 py-3 hover:bg-[#F6F4EF] dark:hover:bg-[#22221E]/60 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#EDEAE2] dark:bg-[#22221E] text-[#141413] dark:text-[#F2EFE9]">
                    <ShoppingCart className="h-4 w-4" strokeWidth={1.75} />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-[#141413] dark:text-[#F2EFE9]">
                      Bulk Order
                    </div>
                    <div className="text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
                      Paste numbers or Excel upload
                    </div>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-[#5C5A54] dark:text-[#9A968C] group-hover:text-[#C84B2A] dark:group-hover:text-[#E2603C]" strokeWidth={1.75} />
              </Link>

              <Link
                href="/dashboard/mtn-verification"
                className="group flex items-center justify-between px-4 py-3 hover:bg-[#F6F4EF] dark:hover:bg-[#22221E]/60 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-md border border-[#B8860B]/30 bg-[#B8860B]/10 text-[#8F6700] dark:text-[#E5B842]">
                    <ShieldCheck className="h-4 w-4" strokeWidth={1.75} />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-[#141413] dark:text-[#F2EFE9]">
                      MTN Verification
                    </div>
                    <div className="text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
                      Check subscriber eligibility
                    </div>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-[#5C5A54] dark:text-[#9A968C] group-hover:text-[#B8860B] dark:group-hover:text-[#E5B842]" strokeWidth={1.75} />
              </Link>

              <Link
                href="/dashboard/reports"
                className="group flex items-center justify-between px-4 py-3 hover:bg-[#F6F4EF] dark:hover:bg-[#22221E]/60 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#EDEAE2] dark:bg-[#22221E] text-[#141413] dark:text-[#F2EFE9]">
                    <BarChart3 className="h-4 w-4" strokeWidth={1.75} />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-[#141413] dark:text-[#F2EFE9]">
                      Analytics &amp; Reports
                    </div>
                    <div className="text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
                      Export &amp; track settlement
                    </div>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-[#5C5A54] dark:text-[#9A968C] group-hover:text-[#C84B2A] dark:group-hover:text-[#E2603C]" strokeWidth={1.75} />
              </Link>
            </div>
          </div>

          {/* Direct Carrier Route Card */}
          <div className="rounded-md border border-[#B8860B]/35 dark:border-[#B8860B]/35 border-t-2 border-t-[#B8860B] bg-[#B8860B]/[0.06] dark:bg-[#B8860B]/10 p-5 space-y-3">
            <div className="space-y-1">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#8F6700] dark:text-[#E5B842]">
                Direct Carrier Route
              </span>
              <h4 className="font-display text-base font-semibold text-[#141413] dark:text-[#F2EFE9]">
                MTN Data Bundles
              </h4>
              <p className="text-xs text-[#5C5A54] dark:text-[#9A968C]">
                Wholesale rates with automated delivery confirmation.
              </p>
            </div>

            <Link
              href="/dashboard/buy-now?network=MTN"
              className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#B8860B] hover:bg-[#9A6E08] text-white font-semibold text-xs px-3 transition-colors"
            >
              <span>Order MTN</span>
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </Link>
          </div>

          {/* Support Desk Card */}
          <Link
            href="/admin/chat"
            className="group flex items-center justify-between p-4 rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] hover:border-[#C84B2A] dark:hover:border-[#E2603C] transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#22221E] text-[#141413] dark:text-[#F2EFE9]">
                <Headphones className="h-4 w-4" strokeWidth={1.75} />
              </div>
              <div>
                <div className="text-xs font-semibold text-[#141413] dark:text-[#F2EFE9]">
                  Need assistance?
                </div>
                <div className="text-[11px] text-[#5C5A54] dark:text-[#9A968C]">
                  Contact okdata Support Desk
                </div>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-[#5C5A54] dark:text-[#9A968C] group-hover:text-[#C84B2A] dark:group-hover:text-[#E2603C]" strokeWidth={1.75} />
          </Link>
        </div>
      </div>
    </div>
  );
}
