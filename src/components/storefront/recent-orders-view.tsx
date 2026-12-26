"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, ShoppingCart } from "lucide-react";
import { fromPesewas, storefrontOrderCode } from "@/lib/storefront-utils";

export interface StorefrontOrderData {
  id: string;
  seq: number;
  paymentReference: string;
  customerPhone: string;
  customerEmail: string | null;
  sellingPrice: number;
  commission: number;
  status: string;
  createdAt: string;
  product: {
    dataPackage: {
      network: string;
      gbAmount: number;
    };
  };
}

const ORDER_BADGES: Record<string, { label: string; cls: string; dot: string }> = {
  PENDING: {
    label: "Awaiting MoMo",
    cls: "border border-[#B8860B]/35 dark:border-[#D4A22A]/40 bg-[#B8860B]/10 dark:bg-[#D4A22A]/12 text-[#8F6706] dark:text-[#D4A22A]",
    dot: "bg-[#B8860B] dark:bg-[#D4A22A]",
  },
  PROCESSING: {
    label: "Fulfilling USSD",
    cls: "border border-[#C84B2A]/30 dark:border-[#E2603C]/35 bg-[#C84B2A]/10 dark:bg-[#E2603C]/12 text-[#C84B2A] dark:text-[#E2603C]",
    dot: "bg-[#C84B2A] dark:bg-[#E2603C] animate-pulse",
  },
  COMPLETED: {
    label: "Delivered",
    cls: "border border-[#1F5C45]/30 dark:border-[#4FA685]/35 bg-[#1F5C45]/10 dark:bg-[#4FA685]/15 text-[#1F5C45] dark:text-[#4FA685]",
    dot: "bg-[#1F5C45] dark:bg-[#4FA685]",
  },
  FAILED: {
    label: "Failed",
    cls: "border border-red-700/30 dark:border-red-400/35 bg-red-700/10 dark:bg-red-500/15 text-red-700 dark:text-red-400",
    dot: "bg-red-700 dark:bg-red-400",
  },
  REFUNDED: {
    label: "Refunded",
    cls: "border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#EDEAE2] dark:bg-[#22221E] text-[#5C5A54] dark:text-[#9A968C]",
    dot: "bg-[#5C5A54] dark:bg-[#9A968C]",
  },
};

const NETWORK_BADGES: Record<string, string> = {
  MTN: "border border-[#B8860B]/35 dark:border-[#D4A22A]/40 bg-[#B8860B]/10 dark:bg-[#D4A22A]/12 text-[#8F6706] dark:text-[#D4A22A]",
  TELECEL: "border border-[#C84B2A]/30 dark:border-[#E2603C]/35 bg-[#C84B2A]/10 dark:bg-[#E2603C]/12 text-[#C84B2A] dark:text-[#E2603C]",
  AIRTELTIGO: "border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#EDEAE2] dark:bg-[#22221E] text-[#141413] dark:text-[#F2EFE9]",
};

function StatusBadge({ status }: { status: string }) {
  const meta = ORDER_BADGES[status] ?? {
    label: status,
    cls: "border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#EDEAE2] dark:bg-[#22221E] text-[#5C5A54] dark:text-[#9A968C]",
    dot: "bg-[#5C5A54] dark:bg-[#9A968C]",
  };
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[10px] font-mono font-medium uppercase tracking-wider ${meta.cls}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
      {meta.label}
    </span>
  );
}

export function RecentOrdersView({
  orders,
  totalOrders,
  page,
  pageSize = 10,
  storeUrl,
}: {
  orders: StorefrontOrderData[];
  totalOrders: number;
  page: number;
  pageSize?: number;
  storeUrl: string;
}) {
  const router = useRouter();
  const totalPages = Math.ceil(totalOrders / pageSize) || 1;

  function goToPage(p: number) {
    const next = Math.max(1, Math.min(totalPages, p));
    const url = new URL(window.location.href);
    url.searchParams.set("orderPage", String(next));
    router.push(url.pathname + url.search);
  }

  if (totalOrders === 0) {
    return (
      <div className="rounded-lg border border-dashed border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] p-12 text-center">
        <ShoppingCart className="mx-auto h-8 w-8 text-[#5C5A54] dark:text-[#9A968C]" strokeWidth={1.75} />
        <p className="mt-3 text-xs font-mono font-semibold uppercase tracking-wider text-[#141413] dark:text-[#F2EFE9]">
          No Customer Sales Yet
        </p>
        <p className="mt-1.5 text-xs text-[#5C5A54] dark:text-[#9A968C] max-w-md mx-auto">
          Share your public storefront link{" "}
          <span className="font-mono font-medium text-[#C84B2A] dark:text-[#E2603C]">{storeUrl}</span>{" "}
          with customers to begin receiving automated orders.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815]">
      {/* Mobile Card List (sm:hidden) */}
      <div className="divide-y divide-[#DFDBD2] dark:divide-[#2E2D28] sm:hidden">
        {orders.map((o) => {
          const code = storefrontOrderCode(o.seq, o.paymentReference);
          const network = o.product.dataPackage.network;
          const gb = o.product.dataPackage.gbAmount;

          return (
            <div key={o.id} className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold tabular-nums text-[#C84B2A] dark:text-[#E2603C]">
                  {code}
                </span>
                <StatusBadge status={o.status} />
              </div>

              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className={`rounded-md px-2 py-0.5 text-[10px] font-mono font-medium uppercase ${NETWORK_BADGES[network] || "border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#EDEAE2] dark:bg-[#22221E] text-[#141413] dark:text-[#F2EFE9]"}`}>
                    {network}
                  </span>
                  <span className="font-mono font-semibold tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                    {gb} GB
                  </span>
                </div>
                <span className="font-mono text-[11px] tabular-nums text-[#5C5A54] dark:text-[#9A968C]">
                  {new Date(o.createdAt).toLocaleString("en-GB", { dateStyle: "short", timeStyle: "short" })}
                </span>
              </div>

              <div className="rounded-md border border-dashed border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#10100E] p-3 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                    Target MSISDN
                  </span>
                  <span className="font-mono font-medium tabular-nums text-[#141413] dark:text-[#F2EFE9]">
                    {o.customerPhone}
                  </span>
                </div>
                {o.customerEmail && (
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-mono uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
                      Buyer Email
                    </span>
                    <span className="text-[#141413] dark:text-[#F2EFE9] truncate max-w-[180px]">
                      {o.customerEmail}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-dashed border-[#DFDBD2] dark:border-[#2E2D28] text-xs font-mono tabular-nums">
                <div>
                  <span className="text-[10px] text-[#5C5A54] dark:text-[#9A968C] uppercase">Paid </span>
                  <span className="font-semibold text-[#141413] dark:text-[#F2EFE9]">
                    GHS {fromPesewas(o.sellingPrice).toFixed(2)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-[#5C5A54] dark:text-[#9A968C] uppercase">Margin </span>
                  <span className="font-semibold text-[#1F5C45] dark:text-[#4FA685]">
                    +GHS {fromPesewas(o.commission).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop Table View (hidden sm:block) */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[#DFDBD2] dark:border-[#2E2D28] bg-[#EDEAE2]/60 dark:bg-[#22221E]/60 text-[10px] font-mono font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
              <th className="px-4 py-3">Order Code</th>
              <th className="px-4 py-3">Bundle Plan</th>
              <th className="px-4 py-3">Customer MSISDN</th>
              <th className="px-4 py-3 text-right">Retail Price</th>
              <th className="px-4 py-3 text-right">Your Margin</th>
              <th className="px-4 py-3 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DFDBD2] dark:divide-[#2E2D28] font-mono tabular-nums">
            {orders.map((o) => (
              <tr key={o.id} className="hover:bg-[#F6F4EF]/80 dark:hover:bg-[#22221E]/50 transition-colors">
                <td className="px-4 py-3">
                  <span className="font-semibold text-[#C84B2A] dark:text-[#E2603C]">
                    {storefrontOrderCode(o.seq, o.paymentReference)}
                  </span>
                  <p className="text-[10px] text-[#5C5A54] dark:text-[#9A968C] font-sans mt-0.5 tabular-nums">
                    {new Date(o.createdAt).toLocaleString("en-GB", { dateStyle: "short", timeStyle: "short" })}
                  </p>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className={`rounded-md px-2 py-0.5 text-[10px] font-mono font-medium uppercase ${NETWORK_BADGES[o.product.dataPackage.network] || "border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#EDEAE2] dark:bg-[#22221E]"}`}>
                      {o.product.dataPackage.network}
                    </span>
                    <span className="font-semibold text-[#141413] dark:text-[#F2EFE9]">
                      {o.product.dataPackage.gbAmount} GB
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <p className="font-medium text-[#141413] dark:text-[#F2EFE9]">{o.customerPhone}</p>
                  {o.customerEmail && (
                    <p className="text-[10px] text-[#5C5A54] dark:text-[#9A968C] max-w-[170px] truncate font-sans" title={o.customerEmail}>
                      {o.customerEmail}
                    </p>
                  )}
                </td>
                <td className="px-4 py-3 text-right text-[#141413] dark:text-[#F2EFE9] font-medium">
                  GHS {fromPesewas(o.sellingPrice).toFixed(2)}
                </td>
                <td className="px-4 py-3 text-right font-semibold text-[#1F5C45] dark:text-[#4FA685]">
                  +GHS {fromPesewas(o.commission).toFixed(2)}
                </td>
                <td className="px-4 py-3 text-right font-sans">
                  <StatusBadge status={o.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination Bar */}
      {totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF]/50 dark:bg-[#10100E]/40 px-4 py-3 text-xs font-mono">
          <span className="text-[#5C5A54] dark:text-[#9A968C] tabular-nums">
            Page <strong className="text-[#141413] dark:text-[#F2EFE9]">{page}</strong> /{" "}
            <strong className="text-[#141413] dark:text-[#F2EFE9]">{totalPages}</strong> ({totalOrders} sales)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => goToPage(page - 1)}
              className="flex items-center gap-1 rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] px-3 py-1.5 text-[11px] font-medium uppercase tracking-wider text-[#141413] dark:text-[#F2EFE9] hover:border-[#C84B2A]/50 dark:hover:border-[#E2603C]/50 disabled:opacity-40 transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>Prev</span>
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => goToPage(page + 1)}
              className="flex items-center gap-1 rounded-md border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] px-3 py-1.5 text-[11px] font-medium uppercase tracking-wider text-[#141413] dark:text-[#F2EFE9] hover:border-[#C84B2A]/50 dark:hover:border-[#E2603C]/50 disabled:opacity-40 transition-colors cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
