"use client";

import * as React from "react";
import { EmptyState, Spinner } from "@/components/shared";
import { StatusBadge } from "@/components/status-badge";
import { formatDateTime, formatGHS } from "@/lib/types";
import { orderCode } from "@/lib/utils";
import { ClipboardList, Store } from "lucide-react";

export interface AdminOrderRow {
  id: number;
  phoneNumber: string;
  network: string;
  gbAmount: number;
  amount: number;
  status: string;
  source?: string;
  externalReference?: string | null;
  providerReference?: string | null;
  createdAt: string;
  batch?: { batchCode: string } | null;
  user?: { name: string; email: string } | null;
  apiCredential?: { name: string; keyPrefix: string } | null;
  storefrontOrder?: {
    seq: number;
    paymentReference: string;
    storefront: { name: string; slug: string };
  } | null;
}

export function SingleOrdersTable({
  orders,
  loading,
  selectedIds,
  onToggleSelectRow,
  onToggleSelectAll,
  onChangeStatus,
}: {
  orders: AdminOrderRow[];
  loading: boolean;
  selectedIds?: Set<number>;
  onToggleSelectRow?: (id: number) => void;
  onToggleSelectAll?: () => void;
  onChangeStatus?: (orderId: number, status: string) => void;
}) {
  if (loading) {
    return (
      <div className="flex justify-center rounded-lg border border-[#DFDBD2] bg-white py-12 dark:border-[#2E2D28] dark:bg-[#181815]">
        <Spinner className="h-6 w-6 text-brand-600" />
      </div>
    );
  }

  const allSelected = selectedIds && selectedIds.size === orders.length && orders.length > 0;

  return (
    <div className="rounded-lg border border-[#DFDBD2] bg-white dark:border-[#2E2D28] dark:bg-[#181815]">
      {orders.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No individual orders found"
          description="Try searching with a different phone number or adjust your status filters."
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-sm text-left">
            <thead>
              <tr className="border-b border-[#DFDBD2] text-xs text-[#5C5A54] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#22221E]">
                {onToggleSelectRow && (
                  <th className="px-3 py-3 w-8 whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={onToggleSelectAll}
                      className="rounded border-[#DFDBD2] dark:border-[#3A3832]"
                    />
                  </th>
                )}
                <th className="px-4 py-3 font-semibold whitespace-nowrap">Order</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">Phone Number</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">Network</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">Bundle</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">Amount</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">Status</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">Storefront</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">Batch</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">User</th>
                {onChangeStatus && <th className="px-4 py-3 font-semibold whitespace-nowrap">Quick Status</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DFDBD2] dark:divide-[#2E2D28]">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-[#F6F4EF] dark:hover:bg-[#22221E]">
                  {onToggleSelectRow && (
                    <td className="px-3 py-3">
                      <input
                        type="checkbox"
                        checked={selectedIds?.has(o.id)}
                        onChange={() => onToggleSelectRow(o.id)}
                        className="rounded border-[#DFDBD2] dark:border-[#3A3832]"
                      />
                    </td>
                  )}
                  <td className="px-4 py-3">
                    <p className="font-mono text-xs font-bold text-brand-600 dark:text-brand-400">
                      {orderCode(o.id)}
                    </p>
                    <p className="text-[11px] text-[#5C5A54]">{formatDateTime(o.createdAt)}</p>
                  </td>
                  <td className="px-4 py-3 font-mono font-bold text-[#141413] dark:text-white">
                    {o.phoneNumber}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        o.network === "MTN"
                          ? "bg-[#B8860B]/10 text-[#7A5900] border border-[#B8860B]/30 dark:bg-[#B8860B]/15 dark:text-[#E5B842]"
                          : o.network === "TELECEL"
                          ? "bg-[#B3261E]/10 text-[#B3261E] border border-[#B3261E]/30 dark:bg-[#B3261E]/20 dark:text-[#E05A4F]"
                          : "bg-brand-100 text-brand-800 border border-brand-300 dark:bg-brand-500/20 dark:text-brand-300"
                      }`}
                    >
                      {o.network}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-semibold">{o.gbAmount} GB</td>
                  <td className="px-4 py-3 font-semibold">{formatGHS(o.amount)}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={o.status} />
                  </td>
                  {/* Storefront column */}
                  <td className="px-4 py-3">
                    {o.storefrontOrder ? (
                      <div className="flex items-start gap-1.5">
                        <Store className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-500" />
                        <div className="min-w-0">
                          <p className="truncate max-w-[120px] text-xs font-semibold text-[#141413] dark:text-[#F2EFE9]">
                            {o.storefrontOrder.storefront.name}
                          </p>
                          <p className="font-mono text-[10px] text-[#5C5A54]">
                            {o.storefrontOrder.paymentReference}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <span className="text-[#9A968C] dark:text-[#78746B]">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-[#5C5A54]">
                    {o.batch?.batchCode ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {o.user ? (
                      <>
                        <p className="font-medium">{o.user.name}</p>
                        <p className="text-[#5C5A54] truncate max-w-[120px]">{o.user.email}</p>
                      </>
                    ) : (
                      "—"
                    )}
                  </td>
                  {onChangeStatus && (
                    <td className="px-4 py-3">
                      <select
                        defaultValue=""
                        onChange={(ev) => {
                          if (ev.target.value) {
                            onChangeStatus(o.id, ev.target.value);
                            ev.target.value = "";
                          }
                        }}
                        className="h-8 rounded-lg border border-[#DFDBD2] bg-[#F6F4EF] px-2 text-xs font-semibold text-[#141413] outline-none transition hover:border-brand-500 dark:border-[#2E2D28] dark:bg-[#181815] dark:text-[#F2EFE9] [&>option]:bg-white [&>option]:text-[#141413] dark:[&>option]:bg-[#181815] dark:[&>option]:text-[#F2EFE9] cursor-pointer"
                      >
                        <option value="" disabled>Change Status ▾</option>
                        <option value="Pending">Pending</option>
                        <option value="Processing">Processing</option>
                        <option value="Processed">Processed</option>
                        <option value="Refund">Refund</option>
                      </select>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
