"use client";

import * as React from "react";
import { EmptyState, Spinner } from "@/components/shared";
import { StatusBadge } from "@/components/status-badge";
import { Store } from "lucide-react";

export interface StorefrontOrderRow {
  id: string;
  seq: number;
  code: string;
  paymentReference: string;
  storeName: string;
  storeSlug: string;
  customerPhone: string;
  customerEmail?: string | null;
  network: string;
  gbAmount: number;
  sellingPrice: number; // pesewas
  status: string;
  commissionState: string;
  underlyingOrderId: number | null;
  paidAt: string | null;
  createdAt: string;
}

const NETWORK_CLS: Record<string, string> = {
  MTN: "bg-[#B8860B]/10 text-[#7A5900] border border-[#B8860B]/30 dark:bg-[#B8860B]/15 dark:text-[#E5B842]",
  TELECEL: "bg-[#B3261E]/10 text-[#B3261E] border border-[#B3261E]/30 dark:bg-[#B3261E]/20 dark:text-[#E05A4F]",
  AIRTELTIGO: "bg-brand-100 text-brand-800 border border-brand-300 dark:bg-brand-500/20 dark:text-brand-300",
};

function ghs(pesewas: number) {
  return `GHS ${(pesewas / 100).toFixed(2)}`;
}

function fmt(iso: string) {
  return new Date(iso).toLocaleString("en-GH", { dateStyle: "medium", timeStyle: "short" });
}

export function StorefrontOrdersTable({
  orders,
  loading,
}: {
  orders: StorefrontOrderRow[];
  loading: boolean;
}) {
  if (loading) {
    return (
      <div className="flex justify-center rounded-lg border border-[#DFDBD2] bg-white py-12 dark:border-[#2E2D28] dark:bg-[#181815]">
        <Spinner className="h-6 w-6 text-brand-600" />
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-[#DFDBD2] bg-white dark:border-[#2E2D28] dark:bg-[#181815]">
      {orders.length === 0 ? (
        <EmptyState
          icon={Store}
          title="No storefront orders found"
          description="Storefront sales from your resellers will appear here once buyers start purchasing."
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-sm text-left">
            <thead>
              <tr className="border-b border-[#DFDBD2] text-xs text-[#5C5A54] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#22221E]">
                <th className="px-4 py-3 font-semibold whitespace-nowrap">Reference</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">Store</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">Customer Phone</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">Network</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">Bundle</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">Amount</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">Status</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">Commission</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">Order ID</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DFDBD2] dark:divide-[#2E2D28]">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-[#F6F4EF] dark:hover:bg-[#22221E]">
                  {/* Reference / code */}
                  <td className="px-4 py-3">
                    <p className="font-mono text-xs font-bold text-brand-600 dark:text-brand-400">
                      {o.code}
                    </p>
                    <p className="mt-0.5 font-mono text-[10px] text-[#5C5A54]">
                      {o.paymentReference}
                    </p>
                  </td>

                  {/* Store */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <Store className="h-3.5 w-3.5 shrink-0 text-brand-500" />
                      <div>
                        <p className="font-semibold text-[#141413] dark:text-[#F2EFE9]">
                          {o.storeName}
                        </p>
                        <p className="text-[10px] text-[#5C5A54]">/{o.storeSlug}</p>
                      </div>
                    </div>
                  </td>

                  {/* Phone & Email */}
                  <td className="px-4 py-3">
                    <p className="font-mono font-bold text-[#141413] dark:text-white">{o.customerPhone}</p>
                    {o.customerEmail && (
                      <p className="text-[11px] text-[#5C5A54] dark:text-[#9A968C] max-w-[170px] truncate" title={o.customerEmail}>
                        {o.customerEmail}
                      </p>
                    )}
                  </td>

                  {/* Network */}
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        NETWORK_CLS[o.network] ?? NETWORK_CLS.AIRTELTIGO
                      }`}
                    >
                      {o.network}
                    </span>
                  </td>

                  {/* Bundle */}
                  <td className="px-4 py-3 font-semibold">{o.gbAmount} GB</td>

                  {/* Amount */}
                  <td className="px-4 py-3 font-semibold">{ghs(o.sellingPrice)}</td>

                  {/* Status */}
                  <td className="px-4 py-3">
                    {o.status === "AWAITING_PAYMENT" ? (
                      <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold bg-[#EDEAE2] text-[#5C5A54] border border-[#DFDBD2] dark:bg-[#22221E] dark:text-[#9A968C] dark:border-[#2E2D28]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#5C5A54]" />
                        Awaiting Payment
                      </span>
                    ) : (
                      <StatusBadge status={o.status} />
                    )}
                  </td>

                  {/* Commission state */}
                  <td className="px-4 py-3">
                    {o.underlyingOrderId ? (
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          o.commissionState === "AVAILABLE"
                            ? "bg-forest-500/10 text-forest-500 dark:bg-forest-500/20 dark:text-[#34966F]"
                            : o.commissionState === "WITHDRAWN"
                            ? "bg-[#DFDBD2] text-[#5C5A54] dark:bg-[#2E2D28] dark:text-[#9A968C]"
                            : o.commissionState === "REVERSED"
                            ? "bg-[#B3261E]/10 text-[#B3261E] dark:bg-[#B3261E]/20 dark:text-[#E05A4F]"
                            : "bg-[#B8860B]/10 text-[#7A5900] dark:bg-[#B8860B]/15 dark:text-[#E5B842]"
                        }`}
                      >
                        {o.commissionState}
                      </span>
                    ) : (
                      <span className="text-[#9A968C] dark:text-[#78746B] text-xs">—</span>
                    )}
                  </td>

                  {/* Underlying order ID */}
                  <td className="px-4 py-3 font-mono text-xs">
                    {o.underlyingOrderId ? (
                      <span className="font-semibold text-forest-500 dark:text-[#34966F]">
                        #{o.underlyingOrderId}
                      </span>
                    ) : (
                      <span className="text-[11px] text-[#5C5A54] italic">Unpaid</span>
                    )}
                  </td>

                  {/* Date */}
                  <td className="px-4 py-3 text-xs text-[#5C5A54]">
                    {fmt(o.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
