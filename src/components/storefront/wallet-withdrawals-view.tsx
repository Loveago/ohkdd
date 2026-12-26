"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Copy, Check, ArrowDownToLine } from "lucide-react";
import { fromPesewas } from "@/lib/storefront-utils";

export interface ResellerWithdrawalItem {
  id: string;
  seq: number;
  reference: string;
  amount: number;
  fee: number;
  netAmount: number;
  network: string;
  momoNumber: string;
  accountName: string;
  status: string;
  adminNote: string | null;
  requestedAt: string;
}

export function WalletWithdrawalsView({
  withdrawals,
  total,
  page,
  pageSize = 10,
}: {
  withdrawals: ResellerWithdrawalItem[];
  total: number;
  page: number;
  pageSize?: number;
}) {
  const router = useRouter();
  const totalPages = Math.ceil(total / pageSize) || 1;
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  function copy(text: string, id: string) {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  function goToPage(p: number) {
    const next = Math.max(1, Math.min(totalPages, p));
    const url = new URL(window.location.href);
    url.searchParams.set("wdPage", String(next));
    router.push(url.pathname + url.search);
  }

  if (total === 0) {
    return (
      <div className="rounded-lg border border-dashed border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815] p-12 text-center text-xs text-[#5C5A54] dark:text-[#9A968C]">
        <ArrowDownToLine className="mx-auto h-7 w-7 text-[#5C5A54] dark:text-[#9A968C] mb-2" strokeWidth={1.75} />
        <p className="font-mono uppercase tracking-wider text-[11px]">No withdrawal payouts requested yet.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-[#DFDBD2] dark:border-[#2E2D28] bg-[#FFFFFF] dark:bg-[#181815]">
      {/* Mobile Receipt Card View (sm:hidden) */}
      <div className="divide-y divide-dashed divide-[#DFDBD2] dark:divide-[#2E2D28] sm:hidden">
        {withdrawals.map((w) => {
          const isPending = w.status === "PENDING";
          const isApproved = w.status === "APPROVED";
          const isRejected = w.status === "REJECTED";

          return (
            <div key={w.id} className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 font-mono text-xs font-semibold tabular-nums text-[#C84B2A] dark:text-[#E2603C]">
                  <span>{w.reference}</span>
                  <button
                    type="button"
                    onClick={() => copy(w.reference, w.id)}
                    className="text-[#5C5A54] dark:text-[#9A968C] hover:text-[#141413] dark:hover:text-[#F2EFE9] cursor-pointer"
                    aria-label="Copy reference"
                  >
                    {copiedId === w.id ? (
                      <Check className="h-3 w-3 text-[#1F5C45] dark:text-[#4FA685]" strokeWidth={1.75} />
                    ) : (
                      <Copy className="h-3 w-3" strokeWidth={1.75} />
                    )}
                  </button>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[10px] font-mono font-medium uppercase tracking-wider ${
                    isApproved
                      ? "border border-[#1F5C45]/30 dark:border-[#4FA685]/35 bg-[#1F5C45]/10 dark:bg-[#4FA685]/15 text-[#1F5C45] dark:text-[#4FA685]"
                      : isRejected
                      ? "border border-red-700/30 dark:border-red-400/35 bg-red-700/10 dark:bg-red-500/15 text-red-700 dark:text-red-400"
                      : "border border-[#B8860B]/35 dark:border-[#D4A22A]/40 bg-[#B8860B]/10 dark:bg-[#D4A22A]/12 text-[#8F6706] dark:text-[#D4A22A]"
                  }`}
                >
                  {isPending && <span className="h-1.5 w-1.5 rounded-full bg-[#B8860B] dark:bg-[#D4A22A] animate-pulse" />}
                  {w.status}
                </span>
              </div>

              <div className="rounded-md border border-dashed border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF] dark:bg-[#10100E] p-3 text-xs space-y-1.5 font-mono tabular-nums">
                <div className="flex justify-between text-[#5C5A54] dark:text-[#9A968C]">
                  <span>Gross Requested</span>
                  <span className="font-medium text-[#141413] dark:text-[#F2EFE9]">
                    GHS {fromPesewas(w.amount).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-[#5C5A54] dark:text-[#9A968C]">
                  <span>Settlement Fee</span>
                  <span>−GHS {fromPesewas(w.fee).toFixed(2)}</span>
                </div>
                <div className="flex justify-between border-t border-dashed border-[#DFDBD2] dark:border-[#2E2D28] pt-1.5">
                  <span className="font-semibold text-[#141413] dark:text-[#F2EFE9]">Net MoMo Payout</span>
                  <span className="font-semibold text-[#1F5C45] dark:text-[#4FA685]">
                    GHS {fromPesewas(w.netAmount).toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="text-xs space-y-0.5 font-mono tabular-nums">
                <p className="text-[#141413] dark:text-[#F2EFE9] font-medium">
                  {w.network} · {w.momoNumber}
                </p>
                <p className="text-[11px] text-[#5C5A54] dark:text-[#9A968C] font-sans">{w.accountName}</p>
                {w.adminNote && (
                  <p className="mt-1.5 text-[11px] text-[#8F6706] dark:text-[#D4A22A] font-sans border-l-2 border-[#B8860B] dark:border-[#D4A22A] pl-2">
                    Note: {w.adminNote}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop Table View */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[#DFDBD2] dark:border-[#2E2D28] bg-[#EDEAE2]/60 dark:bg-[#22221E]/60 text-[10px] font-mono font-semibold uppercase tracking-wider text-[#5C5A54] dark:text-[#9A968C]">
              <th className="px-4 py-3">Reference</th>
              <th className="px-4 py-3 text-right">Gross</th>
              <th className="px-4 py-3 text-right">Fee</th>
              <th className="px-4 py-3 text-right">Net Payout</th>
              <th className="px-4 py-3">Destination MoMo</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Requested At</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-dashed divide-[#DFDBD2] dark:divide-[#2E2D28] font-mono tabular-nums">
            {withdrawals.map((w) => {
              const isPending = w.status === "PENDING";
              const isApproved = w.status === "APPROVED";
              const isRejected = w.status === "REJECTED";

              return (
                <tr key={w.id} className="hover:bg-[#F6F4EF]/80 dark:hover:bg-[#22221E]/50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5 font-semibold text-[#C84B2A] dark:text-[#E2603C]">
                      <span>{w.reference}</span>
                      <button
                        type="button"
                        onClick={() => copy(w.reference, w.id)}
                        className="text-[#5C5A54] dark:text-[#9A968C] hover:text-[#141413] dark:hover:text-[#F2EFE9] cursor-pointer"
                        aria-label="Copy reference"
                      >
                        {copiedId === w.id ? (
                          <Check className="h-3 w-3 text-[#1F5C45] dark:text-[#4FA685]" strokeWidth={1.75} />
                        ) : (
                          <Copy className="h-3 w-3" strokeWidth={1.75} />
                        )}
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right text-[#141413] dark:text-[#F2EFE9] font-medium">
                    GHS {fromPesewas(w.amount).toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-right text-[#5C5A54] dark:text-[#9A968C]">
                    −GHS {fromPesewas(w.fee).toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-right text-[#1F5C45] dark:text-[#4FA685] font-semibold">
                    GHS {fromPesewas(w.netAmount).toFixed(2)}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-[#141413] dark:text-[#F2EFE9]">
                      {w.network} · {w.momoNumber}
                    </p>
                    <p className="text-[10px] text-[#5C5A54] dark:text-[#9A968C] font-sans">{w.accountName}</p>
                  </td>
                  <td className="px-4 py-3 font-sans">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[10px] font-mono font-medium uppercase tracking-wider ${
                        isApproved
                          ? "border border-[#1F5C45]/30 dark:border-[#4FA685]/35 bg-[#1F5C45]/10 dark:bg-[#4FA685]/15 text-[#1F5C45] dark:text-[#4FA685]"
                          : isRejected
                          ? "border border-red-700/30 dark:border-red-400/35 bg-red-700/10 dark:bg-red-500/15 text-red-700 dark:text-red-400"
                          : "border border-[#B8860B]/35 dark:border-[#D4A22A]/40 bg-[#B8860B]/10 dark:bg-[#D4A22A]/12 text-[#8F6706] dark:text-[#D4A22A]"
                      }`}
                    >
                      {isPending && <span className="h-1.5 w-1.5 rounded-full bg-[#B8860B] dark:bg-[#D4A22A] animate-pulse" />}
                      {w.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right text-[#5C5A54] dark:text-[#9A968C] text-[11px]">
                    {new Date(w.requestedAt).toLocaleString("en-GB", { dateStyle: "short", timeStyle: "short" })}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination Bar */}
      {totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DFDBD2] dark:border-[#2E2D28] bg-[#F6F4EF]/50 dark:bg-[#10100E]/40 px-4 py-3 text-xs font-mono">
          <span className="text-[#5C5A54] dark:text-[#9A968C] tabular-nums">
            Page <strong className="text-[#141413] dark:text-[#F2EFE9]">{page}</strong> /{" "}
            <strong className="text-[#141413] dark:text-[#F2EFE9]">{totalPages}</strong> ({total} payouts)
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
